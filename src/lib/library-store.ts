import "server-only";
import { db, unwrap } from "./db";

export async function isSaved(userId: string, videoId: string): Promise<boolean> {
  const row = unwrap(
    await db().from("library_entries").select("video_id").eq("user_id", userId).eq("video_id", videoId).maybeSingle(),
  );
  return row !== null;
}

/** All video ids this Kullanıcı has in Kütüphane; used to mark Kaydet on cards. */
export async function listSavedVideoIds(userId: string): Promise<Set<string>> {
  const rows = unwrap(await db().from("library_entries").select("video_id").eq("user_id", userId)) as { video_id: string }[];
  return new Set(rows.map((r) => r.video_id));
}

/** Adds the video if missing, removes it if present. Returns whether it is saved afterwards. */
export async function toggleSaved(userId: string, videoId: string): Promise<boolean> {
  if (await isSaved(userId, videoId)) {
    unwrap(await db().from("library_entries").delete().eq("user_id", userId).eq("video_id", videoId));
    return false;
  }
  unwrap(
    await db()
      .from("library_entries")
      .insert({ user_id: userId, video_id: videoId, saved_at: new Date().toISOString() }),
  );
  return true;
}
