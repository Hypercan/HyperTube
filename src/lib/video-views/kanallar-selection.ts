/** Kanallar / tek kanal: only the Kullanıcı's Kaynak kanallar, newest first; Ön eleme never filters. */
export function selectChannelsView<T extends { channelId: string; publishedAt: string | null }>(
  videos: T[],
  channelIds: Iterable<string>,
): T[] {
  const allowed = new Set(channelIds);
  return videos
    .filter((v) => allowed.has(v.channelId))
    .sort((a, b) => publishedMs(b.publishedAt) - publishedMs(a.publishedAt));
}

function publishedMs(iso: string | null): number {
  return iso ? Date.parse(iso) : 0;
}
