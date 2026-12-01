import "server-only";
import { db, unwrap } from "../db";
import type { RequestContext } from "../user-context";
import { selectLibraryView } from "./kutuphane-selection";
import { toViewVideo, VIDEO_COLUMNS, type VideoRow, type ViewVideo } from "./video";

type LibraryRow = {
  user_id: string;
  saved_at: string;
  videos: VideoRow;
};

export async function kutuphaneView(ctx: RequestContext): Promise<ViewVideo[]> {
  const rows = unwrap(
    await db()
      .from("library_entries")
      .select(`user_id, saved_at, videos(${VIDEO_COLUMNS})`)
      .eq("user_id", ctx.userId)
      .order("saved_at", { ascending: false }),
  ) as unknown as LibraryRow[];
  return selectLibraryView(
    rows.map((r) => ({ ...r, userId: r.user_id, savedAt: r.saved_at })),
    ctx.userId,
  ).map((r) => toViewVideo(r.videos, { goalName: null, score: null, reason: null }));
}
