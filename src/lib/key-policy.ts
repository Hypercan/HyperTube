export type StoredKeys = { gemini: string | null; youtube: string | null };

/** Effective Google keys for one Kullanıcı (ADR-0009). */
export type Keys = {
  gemini: string | null;
  /** Cheap metadata calls (videos, channels, playlists): never null, falls back to the server key. */
  youtube: string;
  /** search.list (Arama, Keşif araması): ~100 calls/day, so the server key is the Sahip's alone. */
  youtubeSearch: string | null;
};

export function resolveKeys({
  stored,
  isOwner,
  server,
}: {
  stored: StoredKeys;
  isOwner: boolean;
  server: { gemini: () => string; youtube: () => string };
}): Keys {
  const ownerFallback = (own: string | null, serverKey: () => string) => own ?? (isOwner ? serverKey() : null);
  return {
    gemini: ownerFallback(stored.gemini, server.gemini),
    youtube: stored.youtube ?? server.youtube(),
    youtubeSearch: ownerFallback(stored.youtube, server.youtube),
  };
}
