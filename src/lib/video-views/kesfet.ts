import "server-only";
import { db, unwrap, type Channel } from "../db";
import { DEFAULT_FEED_OPTIONS } from "../feed";
import { listChannelsForScope, listGoalsForScope } from "../tenancy";
import type { RequestContext } from "../user-context";
import { selectKesfetView } from "./kesfet-selection";
import { toViewVideo, VIDEO_COLUMNS, type VideoRow, type ViewVideo } from "./video";

const MAX_SCREENED = 500;

type ScreeningRow = {
  goal_id: string | null;
  score: number;
  reason: string;
  goals: { name: string } | null;
  videos: VideoRow;
};

/** True when at least one Hedef still runs Keşif araması (missing column = on). */
export async function anyDiscoveryEnabled(ctx: RequestContext): Promise<boolean> {
  const goals = await listGoalsForScope(ctx);
  if (!goals.length) return true;
  const rows = unwrap(await db().from("goals").select("*").in(
    "id",
    goals.map((g) => g.id),
  )) as { discovery_enabled?: boolean }[];
  return rows.some((g) => g.discovery_enabled !== false);
}

export async function kesfetView(ctx: RequestContext): Promise<ViewVideo[]> {
  const [channels, rows] = await Promise.all([
    listChannelsForScope(ctx) as Promise<Channel[]>,
    db()
      .from("screenings")
      .select(`goal_id, score, reason, goals(name), videos!inner(${VIDEO_COLUMNS})`)
      .eq("user_id", ctx.userId)
      .not("goal_id", "is", null)
      .gte("score", DEFAULT_FEED_OPTIONS.minScore)
      .order("score", { ascending: false })
      .limit(MAX_SCREENED)
      .then((result) => unwrap(result) as unknown as ScreeningRow[]),
  ]);
  const sourceChannelIds = new Set(channels.map((c) => c.id));
  return selectKesfetView(
    rows.map((r) => ({ ...r, goalId: r.goal_id, channelId: r.videos.channel_id })),
    sourceChannelIds,
  ).map((r) => toViewVideo(r.videos, { goalName: r.goals?.name ?? null, score: r.score, reason: r.reason }));
}
