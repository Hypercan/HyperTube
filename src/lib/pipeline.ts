import "server-only";
import { addCandidates, screenAndSave, toVideoRow, type ScreeningCandidate } from "./candidates";
import { db, today, unwrap, type Channel, type Goal } from "./db";
import { MIN_VIDEO_SECONDS } from "./duration";
import { buildFeed } from "./feed";
import { friendlyGeminiError, generateDiscoveryQueries, type CallOptions } from "./gemini";
import type { RefreshEvent } from "./refresh-progress";
import type { RequestContext } from "./request-context";
import type { StepTimer } from "./step-timing";
import { fetchLatestUploadIds, fetchVideos, searchVideoIds } from "./youtube";

/** Small, so a first Akış is built within seconds; the rest is screened in full batches. */
const FIRST_SCREENING_BATCH = 10;
const SCREENING_BATCH = 25;
/** Gemini's free tier allows about 15 requests a minute (ADR-0003). */
const SCREENING_PAUSE_MS = 4_000;
const RECENTLY_SHOWN_DAYS = 7;
const REFRESH_AFTER_DAYS = 25;
const MAX_SCREENED_PER_RUN = 250;
/** Time kept back after Ön eleme so the Akış is always rebuilt before the serverless limit. */
const FEED_RESERVE_MS = 25_000;

/** Keşif araması costs one search.list call per query; the rest of the ~100/day is left for manual Arama. */
const DISCOVERY_QUERIES_PER_GOAL = 3;
const DISCOVERY_RESULTS_PER_QUERY = 15;
const MAX_DISCOVERY_GOALS_PER_RUN = 8;
const DISCOVER_EVERY_MS = 20 * 3600_000;

export type PipelineReport = {
  newVideos: number;
  discovered: number;
  screened: number;
  pending: number;
  feedSize: number;
  refreshed: number;
  deleted: number;
  screeningError: string | null;
  discoveryError: string | null;
};

/**
 * The daily job: Kaynak kanallar + Keşif araması → Adaylar → Ön eleme → Akış. Channels and
 * Keşif searches run in parallel; the Akış is built after the first Ön eleme batch and again at
 * the end. Ön eleme stops when the time budget runs out or Gemini is unavailable; whatever was
 * screened still makes an Akış, and the rest is picked up by the next run.
 */
export async function runDailyPipeline({
  budgetMs,
  ctx,
  time = (_step, run) => run(),
  onProgress = () => {},
}: {
  budgetMs: number;
  ctx: RequestContext;
  time?: StepTimer;
  onProgress?: (event: RefreshEvent) => void;
}): Promise<PipelineReport> {
  if (!ctx.gemini) {
    return {
      newVideos: 0,
      discovered: 0,
      screened: 0,
      pending: 0,
      feedSize: 0,
      refreshed: 0,
      deleted: 0,
      screeningError: null,
      discoveryError: null,
    };
  }
  const { userId, youtubeSearch } = ctx;
  const geminiOpts: CallOptions = { apiKey: ctx.gemini };
  const deadline = Date.now() + budgetMs;
  const [{ refreshed, deleted }, newVideos, searched] = await Promise.all([
    time("saklama temizliği", enforceRetention),
    time("kanal tarama", () => ingestChannels(userId, ctx.youtube, time)).then((found) => {
      onProgress({ type: "channels-scanned", found });
      return found;
    }),
    youtubeSearch ? time("keşif", () => searchDiscovery(deadline - FEED_RESERVE_MS, userId, geminiOpts, youtubeSearch, time)) : null,
  ]);
  let discovery = { inserted: 0, error: null as string | null };
  if (searched) {
    discovery = { inserted: await addDiscovered(searched.searches, ctx.youtube, time), error: searched.error };
    onProgress({ type: "discovery-finished", found: discovery.inserted, error: discovery.error });
  } else {
    onProgress({ type: "discovery-skipped" });
  }

  const rebuildFeed = async () => {
    const size = await time("akış kurma", () => buildTodayFeed(userId));
    onProgress({ type: "feed-built", size });
    return size;
  };
  const { screened, pending, error } = await time("ön eleme", () =>
    screenPending(deadline - FEED_RESERVE_MS, userId, geminiOpts, time, onProgress, rebuildFeed),
  );
  const feedSize = await rebuildFeed();
  return {
    newVideos,
    discovered: discovery.inserted,
    screened,
    pending,
    feedSize,
    refreshed,
    deleted,
    screeningError: error,
    discoveryError: discovery.error,
  };
}

async function userGoals(userId: string): Promise<Goal[]> {
  return unwrap(await db().from("goals").select("id, name, description").order("created_at").eq("user_id", userId)) as Goal[];
}

async function ingestChannels(userId: string, youtubeKey: string, time: StepTimer): Promise<number> {
  const channels = unwrap(await db().from("channels").select("*").eq("user_id", userId)) as Channel[];
  const syncedRecently = (c: Channel) => c.last_synced_at && Date.now() - Date.parse(c.last_synced_at) < 3 * 3600_000;

  const inserted = await Promise.all(
    channels
      .filter((c) => !syncedRecently(c))
      .map((channel) =>
        time(`kanal: ${channel.title}`, async () => {
          const count = await addCandidates(await fetchLatestUploadIds(channel.uploads_playlist_id, youtubeKey), "channel", youtubeKey);
          unwrap(
            await db()
              .from("channels")
              .update({ last_synced_at: new Date().toISOString() })
              .eq("user_id", userId)
              .eq("id", channel.id),
          );
          return count;
        }),
      ),
  );
  return inserted.reduce((sum, n) => sum + n, 0);
}

type GoalSearch = { goalId: string; goalName: string; queries: string[]; ids: string[] };

/** Only searches: the Adaylar are added after the channel scan, so a Kaynak kanal video is never stored as a Keşif one. */
async function searchDiscovery(
  deadline: number,
  userId: string,
  geminiOpts: CallOptions,
  searchKey: string,
  time: StepTimer,
): Promise<{ searches: GoalSearch[]; error: string | null }> {
  const goals = unwrap(
    await db()
      .from("goals")
      .select("id, name, description, discovery_queries, discovered_at")
      .order("created_at")
      .eq("user_id", userId),
  ) as (Goal & { discovery_queries: string[]; discovered_at: string | null })[];
  const due = goals
    .filter((g) => !g.discovered_at || Date.now() - Date.parse(g.discovered_at) > DISCOVER_EVERY_MS)
    .slice(0, MAX_DISCOVERY_GOALS_PER_RUN);
  if (!due.length || deadline - Date.now() < 60_000) return { searches: [], error: null };

  let queries: Map<string, string[]>;
  try {
    queries = await time("keşif sorguları", () =>
      generateDiscoveryQueries(due, DISCOVERY_QUERIES_PER_GOAL, { deadline, ...geminiOpts }),
    );
  } catch (e) {
    return { searches: [], error: friendlyGeminiError(e) };
  }

  const settled = await Promise.allSettled(
    due.flatMap((goal) => {
      const list = queries.get(goal.id);
      if (!list) return [];
      return [
        Promise.all(
          list.map((query, i) =>
            time(`keşif araması: ${query}`, () =>
              searchVideoIds(query, { duration: i < list.length - 1 ? "long" : "medium", maxResults: DISCOVERY_RESULTS_PER_QUERY }, searchKey),
            ),
          ),
        ).then((found): GoalSearch => ({ goalId: goal.id, goalName: goal.name, queries: list, ids: [...new Set(found.flat())] })),
      ];
    }),
  );
  const failure = settled.find((r) => r.status === "rejected");
  return {
    searches: settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
    error: failure ? friendlyGeminiError(failure.reason) : null,
  };
}

async function addDiscovered(searches: GoalSearch[], youtubeKey: string, time: StepTimer): Promise<number> {
  const inserted = await Promise.all(
    searches.map((search) =>
      time(`keşif adayları: ${search.goalName}`, async () => {
        const count = await addCandidates(search.ids, "discovery", youtubeKey);
        unwrap(
          await db()
            .from("goals")
            .update({ discovery_queries: search.queries, discovered_at: new Date().toISOString() })
            .eq("id", search.goalId),
        );
        return count;
      }),
    ),
  );
  return inserted.reduce((sum, n) => sum + n, 0);
}

function screeningBatches<T>(items: T[]): T[][] {
  const batches = [items.slice(0, FIRST_SCREENING_BATCH)];
  for (let i = FIRST_SCREENING_BATCH; i < items.length; i += SCREENING_BATCH) batches.push(items.slice(i, i + SCREENING_BATCH));
  return batches.filter((b) => b.length);
}

async function screenPending(
  deadline: number,
  userId: string,
  geminiOpts: CallOptions,
  time: StepTimer,
  onProgress: (event: RefreshEvent) => void,
  buildEarlyFeed: () => Promise<unknown>,
): Promise<{ screened: number; pending: number; error: string | null }> {
  const goals = await userGoals(userId);
  if (!goals.length) {
    onProgress({ type: "screening-started", total: 0 });
    return { screened: 0, pending: 0, error: null };
  }

  const pending = unwrap(
    await time("ön eleme adayları sorgusu", async () =>
      db()
        .from("videos")
        .select("id, title, channel_title, description, screenings(video_id)")
        .gte("duration_seconds", MIN_VIDEO_SECONDS)
        .eq("screenings.user_id", userId)
        .is("screenings", null)
        .order("fetched_at", { ascending: false })
        .limit(MAX_SCREENED_PER_RUN),
    ),
  ) as ScreeningCandidate[];

  onProgress({ type: "screening-started", total: pending.length });

  let screened = 0;
  let error: string | null = null;
  for (const [i, batch] of screeningBatches(pending).entries()) {
    if (deadline - Date.now() < 20_000) break;
    if (i > 0) {
      const pause = time("ön eleme beklemesi", () => new Promise((resolve) => setTimeout(resolve, SCREENING_PAUSE_MS)));
      await Promise.all([pause, i === 1 ? buildEarlyFeed() : null]);
    }
    try {
      const count = await time("ön eleme partisi", () => screenAndSave(userId, goals, batch, { deadline, ...geminiOpts }));
      screened += count;
      onProgress({ type: "batch-screened", count });
    } catch (e) {
      error = friendlyGeminiError(e);
      onProgress({ type: "screening-stopped", error });
      break;
    }
  }
  return { screened, pending: Math.max(0, pending.length - screened), error };
}

async function buildTodayFeed(userId: string): Promise<number> {
  const date = today();
  const goals = await userGoals(userId);
  const goalIds = goals.map((g) => g.id);
  if (!goalIds.length) return 0;

  const candidates = unwrap(
    await db()
      .from("screenings")
      .select("video_id, goal_id, score, videos!inner(duration_seconds)")
      .eq("user_id", userId)
      .not("goal_id", "is", null)
      .in("goal_id", goalIds),
  ) as unknown as { video_id: string; goal_id: string; score: number; videos: { duration_seconds: number } }[];

  const recent = unwrap(
    await db()
      .from("feed_entries")
      .select("video_id")
      .eq("user_id", userId)
      .gte("feed_date", today(RECENTLY_SHOWN_DAYS))
      .lt("feed_date", date),
  ) as { video_id: string }[];

  const entries = buildFeed(
    candidates.map((c) => ({ videoId: c.video_id, goalId: c.goal_id, score: c.score, durationSeconds: c.videos.duration_seconds })),
    goalIds,
    new Set(recent.map((r) => r.video_id)),
  );

  unwrap(await db().from("feed_entries").delete().eq("user_id", userId).eq("feed_date", date));
  if (entries.length) {
    unwrap(
      await db()
        .from("feed_entries")
        .insert(entries.map((e) => ({ user_id: userId, feed_date: date, video_id: e.videoId, goal_id: e.goalId, rank: e.rank }))),
    );
  }
  return entries.length;
}

/**
 * YouTube API data may be stored for at most 30 days, so it is re-fetched before then;
 * videos YouTube no longer returns (deleted, made private) are dropped.
 */
async function enforceRetention(): Promise<{ refreshed: number; deleted: number }> {
  const refreshBefore = new Date(Date.now() - REFRESH_AFTER_DAYS * 86400_000).toISOString();
  const stale = unwrap(await db().from("videos").select("id").lt("fetched_at", refreshBefore)) as { id: string }[];
  if (!stale.length) return { refreshed: 0, deleted: 0 };

  const refreshed = await fetchVideos(stale.map((v) => v.id));
  if (refreshed.length) unwrap(await db().from("videos").upsert(refreshed.map(toVideoRow)));

  const alive = new Set(refreshed.map((v) => v.id));
  const gone = stale.map((v) => v.id).filter((id) => !alive.has(id));
  if (gone.length) unwrap(await db().from("videos").delete().in("id", gone));

  return { refreshed: refreshed.length, deleted: gone.length };
}

/** A Kullanıcı's Hedefler changed: their Ön elemeler are stale, so their next run re-screens from scratch. */
export async function invalidateScreenings(userId: string): Promise<void> {
  unwrap(await db().from("screenings").delete().eq("user_id", userId));
}
