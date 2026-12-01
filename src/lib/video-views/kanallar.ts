import "server-only";
import { db, unwrap } from "../db";
import { ownScreening } from "../screening";
import { listChannelsForScope } from "../tenancy";
import type { RequestContext } from "../user-context";
import { selectChannelsView } from "./kanallar-selection";
import { toViewVideo, VIDEO_COLUMNS, type VideoRow, type ViewVideo } from "./video";

const MAX_VIDEOS = 200;

type ChannelVideoRow = VideoRow & {
  channel_id: string;
  published_at: string | null;
  screenings: { user_id: string; score: number; reason: string; goals: { name: string } | null }[];
};

async function channelIdsFor(ctx: RequestContext, channelId?: string): Promise<string[]> {
  const channels = await listChannelsForScope(ctx);
  if (channelId) return channels.some((c) => c.id === channelId) ? [channelId] : [];
  return channels.map((c) => c.id);
}

async function loadChannelVideos(ctx: RequestContext, channelIds: string[]): Promise<ViewVideo[]> {
  if (!channelIds.length) return [];
  const rows = unwrap(
    await db()
      .from("videos")
      .select(`${VIDEO_COLUMNS}, channel_id, published_at, screenings(user_id, score, reason, goals(name))`)
      .in("channel_id", channelIds)
      .order("published_at", { ascending: false })
      .limit(MAX_VIDEOS),
  ) as unknown as ChannelVideoRow[];

  return selectChannelsView(
    rows.map((r) => ({ row: r, channelId: r.channel_id, publishedAt: r.published_at })),
    channelIds,
  ).map(({ row }) => {
    const screening = ownScreening(row.screenings, ctx.userId);
    return toViewVideo(row, {
      goalName: screening?.goals?.name ?? null,
      score: screening?.score ?? null,
      reason: screening?.reason ?? null,
    });
  });
}

/** All videos from the Kullanıcı's Kaynak kanallar, newest first. */
export async function kanallarView(ctx: RequestContext): Promise<ViewVideo[]> {
  return loadChannelVideos(ctx, await channelIdsFor(ctx));
}

/** One Kaynak kanal's videos for this Kullanıcı, newest first. */
export async function kanalView(ctx: RequestContext, { channelId }: { channelId: string }): Promise<ViewVideo[]> {
  return loadChannelVideos(ctx, await channelIdsFor(ctx, channelId));
}
