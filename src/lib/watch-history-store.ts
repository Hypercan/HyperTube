import "server-only";
import { db, unwrap } from "./db";

export async function touchWatchHistory(userId: string, videoId: string): Promise<{ positionSeconds: number }> {
  const existing = unwrap(
    await db()
      .from("watch_history")
      .select("position_seconds")
      .eq("user_id", userId)
      .eq("video_id", videoId)
      .maybeSingle(),
  ) as { position_seconds: number } | null;
  const positionSeconds = existing?.position_seconds ?? 0;
  unwrap(
    await db()
      .from("watch_history")
      .upsert({
        user_id: userId,
        video_id: videoId,
        opened_at: new Date().toISOString(),
        position_seconds: positionSeconds,
      }),
  );
  return { positionSeconds };
}

export async function saveWatchPosition(userId: string, videoId: string, positionSeconds: number): Promise<void> {
  const seconds = Math.max(0, Math.floor(positionSeconds));
  unwrap(
    await db()
      .from("watch_history")
      .update({ position_seconds: seconds })
      .eq("user_id", userId)
      .eq("video_id", videoId),
  );
}

export async function deleteWatchHistory(userId: string, videoId: string): Promise<void> {
  unwrap(await db().from("watch_history").delete().eq("user_id", userId).eq("video_id", videoId));
}

/** Video ids this Kullanıcı has opened (Geçmiş), for Akış izleme süzgeci. */
export async function listWatchedVideoIds(userId: string): Promise<Set<string>> {
  const rows = unwrap(await db().from("watch_history").select("video_id").eq("user_id", userId)) as { video_id: string }[];
  return new Set(rows.map((r) => r.video_id));
}
