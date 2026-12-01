import "server-only";
import { cache } from "react";
import { db, today, unwrap } from "../db";
import { ownScreening } from "../screening";
import { listGoalsForScope } from "../tenancy";
import type { RequestContext } from "../user-context";
import { toViewVideo, VIDEO_COLUMNS, type VideoRow, type ViewVideo } from "./video";

type FeedRow = {
  goal_id: string;
  goals: { name: string };
  videos: VideoRow & { screenings: { user_id: string; score: number; reason: string }[] };
};

/** The day of the Kullanıcı's most recent Akış, or null before their first one. */
export const latestFeedDate = cache(async (userId: string): Promise<string | null> => {
  const latest = unwrap(
    await db()
      .from("feed_entries")
      .select("feed_date")
      .eq("user_id", userId)
      .lte("feed_date", today())
      .order("feed_date", { ascending: false })
      .limit(1),
  ) as { feed_date: string }[];
  return latest[0]?.feed_date ?? null;
});

export async function akisView(ctx: RequestContext): Promise<ViewVideo[]> {
  const feedDate = await latestFeedDate(ctx.userId);
  if (!feedDate) return [];
  const [goals, rows] = await Promise.all([
    listGoalsForScope(ctx),
    db()
      .from("feed_entries")
      .select(`goal_id, goals(name), videos(${VIDEO_COLUMNS}, screenings(user_id, score, reason))`)
      .eq("user_id", ctx.userId)
      .eq("feed_date", feedDate)
      .order("rank")
      .then((result) => unwrap(result) as unknown as FeedRow[]),
  ]);
  const goalIds = new Set(goals.map((g) => g.id));
  return rows
    .filter((r) => goalIds.has(r.goal_id))
    .map((r) => {
      const screening = ownScreening(r.videos.screenings, ctx.userId);
      return toViewVideo(r.videos, { goalName: r.goals.name, score: screening?.score ?? null, reason: screening?.reason ?? null });
    });
}
