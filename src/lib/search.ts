import "server-only";
import { addCandidates, screenAndSave } from "./candidates";
import { db, unwrap, type Goal } from "./db";
import { DURATION_FILTERS, type DurationFilter } from "./duration";
import { friendlyGeminiError } from "./gemini";
import { getRequestContext } from "./request-context";
import { ownScreening } from "./screening";
import { searchVideoIds } from "./youtube";

const YOUTUBE_DURATION: Record<DurationFilter, "long" | "medium" | "any"> = {
  "20+": "long",
  "60+": "long",
  "4-20": "medium",
  hepsi: "any",
};

export type SearchHit = {
  id: string;
  title: string;
  channelTitle: string;
  durationSeconds: number;
  thumbnailUrl: string | null;
  goalName: string | null;
  score: number | null;
  reason: string | null;
};

type Row = {
  id: string;
  title: string;
  channel_title: string;
  description: string;
  duration_seconds: number;
  thumbnail_url: string | null;
  screenings: { user_id: string; score: number; reason: string; goals: { name: string } | null }[];
};

async function load(ids: string[], filter: DurationFilter): Promise<Row[]> {
  const rows = unwrap(
    await db()
      .from("videos")
      .select("id, title, channel_title, description, duration_seconds, thumbnail_url, screenings(user_id, score, reason, goals(name))")
      .in("id", ids),
  ) as unknown as Row[];
  const { min, max } = DURATION_FILTERS[filter];
  return rows.filter((r) => r.duration_seconds >= min && r.duration_seconds < max);
}

/** Arama: YouTube results, each run through Ön eleme so they can be ranked by the Hedefler. */
export async function searchAndScreen(query: string, filter: DurationFilter): Promise<{ hits: SearchHit[]; screeningError: string | null }> {
  const ctx = await getRequestContext();
  if (!ctx) throw new Error("Giriş gerekli");
  if (!ctx.youtubeSearch) throw new Error("Arama için Ayarlar'dan YouTube API anahtarı ekle.");
  if (!ctx.gemini) throw new Error("Ön eleme için Gemini anahtarı gerekli.");
  const ids = await searchVideoIds(query, { duration: YOUTUBE_DURATION[filter] }, ctx.youtubeSearch);
  await addCandidates(ids, "search", ctx.youtube);

  let rows = await load(ids, filter);
  let screeningError: string | null = null;
  const unscreened = rows.filter((r) => !ownScreening(r.screenings, ctx.userId));
  const goals = unwrap(
    await db().from("goals").select("id, name, description").order("created_at").eq("user_id", ctx.userId),
  ) as Goal[];
  if (goals.length && unscreened.length) {
    try {
      await screenAndSave(ctx.userId, goals, unscreened, { deadline: Date.now() + 45_000, apiKey: ctx.gemini });
      rows = await load(ids, filter);
    } catch (error) {
      screeningError = friendlyGeminiError(error);
    }
  }

  const youtubeOrder = new Map(ids.map((id, i) => [id, i]));
  return {
    hits: rows
      .map((r) => {
        const screening = ownScreening(r.screenings, ctx.userId);
        return {
          id: r.id,
          title: r.title,
          channelTitle: r.channel_title,
          durationSeconds: r.duration_seconds,
          thumbnailUrl: r.thumbnail_url,
          goalName: screening?.goals?.name ?? null,
          score: screening?.score ?? null,
          reason: screening?.reason ?? null,
        };
      })
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || youtubeOrder.get(a.id)! - youtubeOrder.get(b.id)!),
    screeningError,
  };
}
