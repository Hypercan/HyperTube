import "server-only";
import { db, unwrap } from "../db";
import { noteFirstLine, type NoteNode } from "../note";
import { ownScreening } from "../screening";
import type { RequestContext } from "../user-context";
import { selectGecmis } from "./gecmis-selection";
import { toViewVideo, VIDEO_COLUMNS, type VideoRow, type ViewVideo } from "./video";

type HistoryRow = {
  opened_at: string;
  videos: VideoRow & { screenings: { user_id: string; score: number; reason: string; goals: { name: string } | null }[] };
};

export async function gecmisView(ctx: RequestContext, { onlyWithNotes }: { onlyWithNotes: boolean }): Promise<ViewVideo[]> {
  const rows = unwrap(
    await db()
      .from("watch_history")
      .select(`opened_at, videos!inner(${VIDEO_COLUMNS}, screenings(user_id, score, reason, goals(name)))`)
      .eq("user_id", ctx.userId),
  ) as unknown as HistoryRow[];

  if (!rows.length) return [];

  const noteRows = unwrap(
    await db()
      .from("notes")
      .select("video_id, content")
      .eq("user_id", ctx.userId)
      .in(
        "video_id",
        rows.map((r) => r.videos.id),
      ),
  ) as { video_id: string; content: NoteNode }[];
  const firstLines = new Map(noteRows.map((n) => [n.video_id, noteFirstLine(n.content)]));

  const entries = rows.map((r) => {
    const screening = ownScreening(r.videos.screenings, ctx.userId);
    return {
      openedAt: r.opened_at,
      noteFirstLine: firstLines.get(r.videos.id) || null,
      video: toViewVideo(r.videos, {
        goalName: screening?.goals?.name ?? null,
        score: screening?.score ?? null,
        reason: screening?.reason ?? null,
        noteFirstLine: firstLines.get(r.videos.id) || null,
      }),
    };
  });

  return selectGecmis(entries, { onlyWithNotes }).map((e) => e.video);
}
