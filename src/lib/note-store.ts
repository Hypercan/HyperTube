import "server-only";
import { db, unwrap } from "./db";
import { noteToPlainText, type NoteNode } from "./note";

export async function loadNote(userId: string, videoId: string): Promise<NoteNode | null> {
  const row = unwrap(
    await db().from("notes").select("content").eq("user_id", userId).eq("video_id", videoId).maybeSingle(),
  ) as { content: NoteNode } | null;
  return row?.content ?? null;
}

/** A Not with no text is removed, so Geçmiş only counts videos that really have one. */
export async function saveNote(userId: string, videoId: string, content: NoteNode): Promise<void> {
  if (!noteToPlainText(content)) {
    unwrap(await db().from("notes").delete().eq("user_id", userId).eq("video_id", videoId));
    return;
  }
  unwrap(
    await db()
      .from("notes")
      .upsert({ user_id: userId, video_id: videoId, content, updated_at: new Date().toISOString() }),
  );
}
