import { DEFAULT_FEED_OPTIONS } from "../feed";

/** Keşfet: Ön elemeden geçmiş, Hedefe hizmet eden videos from channels the Kullanıcı has not added. */
export function selectKesfetView<T extends { channelId: string; goalId: string | null; score: number }>(
  screened: T[],
  sourceChannelIds: ReadonlySet<string>,
): T[] {
  return screened
    .filter((s) => s.goalId !== null && s.score >= DEFAULT_FEED_OPTIONS.minScore && !sourceChannelIds.has(s.channelId))
    .sort((a, b) => b.score - a.score);
}

export type KesfetEmptyReason = "no-youtube-key" | "discovery-off";

/** Why Keşfet is empty; null when there are videos or no specific setup gap to show. */
export function kesfetEmptyReason({
  videoCount,
  hasYoutubeSearch,
  anyDiscoveryEnabled,
}: {
  videoCount: number;
  hasYoutubeSearch: boolean;
  anyDiscoveryEnabled: boolean;
}): KesfetEmptyReason | null {
  if (videoCount > 0) return null;
  if (!hasYoutubeSearch) return "no-youtube-key";
  if (!anyDiscoveryEnabled) return "discovery-off";
  return null;
}
