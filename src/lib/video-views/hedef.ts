import "server-only";
import { db, unwrap } from "../db";
import type { RequestContext } from "../user-context";
import { selectGoalView } from "./hedef-selection";
import { toViewVideo, VIDEO_COLUMNS, type VideoRow, type ViewVideo } from "./video";

const MAX_SCREENED = 500;

type ScreeningRow = {
  goal_id: string | null;
  score: number;
  reason: string;
  goals: { name: string } | null;
  videos: VideoRow;
};

export async function hedefView(ctx: RequestContext, { goalId }: { goalId: string }): Promise<ViewVideo[]> {
  const rows = unwrap(
    await db()
      .from("screenings")
      .select(`goal_id, score, reason, goals(name), videos!inner(${VIDEO_COLUMNS})`)
      .eq("user_id", ctx.userId)
      .eq("goal_id", goalId)
      .order("score", { ascending: false })
      .limit(MAX_SCREENED),
  ) as unknown as ScreeningRow[];
  return selectGoalView(
    rows.map((r) => ({ ...r, goalId: r.goal_id })),
    goalId,
  ).map((r) => toViewVideo(r.videos, { goalName: r.goals?.name ?? null, score: r.score, reason: r.reason }));
}
