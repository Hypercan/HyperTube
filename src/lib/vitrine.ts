import "server-only";
import { db, unwrap } from "./db";
export type VitrineItem = {
  rank: number;
  video: {
    id: string;
    title: string;
    channel_title: string;
    duration_seconds: number;
    thumbnail_url: string | null;
  };
};

export async function listDemoVitrine(): Promise<VitrineItem[]> {
  const rows = unwrap(
    await db()
      .from("demo_vitrine")
      .select("rank, videos(id, title, channel_title, duration_seconds, thumbnail_url)")
      .order("rank"),
  ) as unknown as { rank: number; videos: VitrineItem["video"] }[];
  return rows.map((r) => ({ rank: r.rank, video: r.videos }));
}

export async function setDemoVitrine(videoIds: string[]): Promise<void> {
  unwrap(await db().from("demo_vitrine").delete().gte("rank", 1));
  const entries = videoIds.slice(0, 20).map((video_id, i) => ({ rank: i + 1, video_id }));
  if (entries.length) unwrap(await db().from("demo_vitrine").insert(entries));
}