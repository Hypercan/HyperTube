/** Keşif araması runs about once a day per Hedef. */
export const DISCOVER_EVERY_MS = 20 * 3600_000;

export const MAX_DISCOVERY_GOALS_PER_RUN = 8;

export type DiscoveryCandidate = {
  id: string;
  discovery_enabled: boolean;
  discovered_at: string | null;
};

/**
 * Yenileme only runs Keşif araması for Hedefler that still have it on and are due.
 * Kapalı Hedefler are skipped entirely.
 */
export function goalsDueForDiscovery<T extends DiscoveryCandidate>(
  goals: T[],
  nowMs: number,
  {
    everyMs = DISCOVER_EVERY_MS,
    limit = MAX_DISCOVERY_GOALS_PER_RUN,
  }: { everyMs?: number; limit?: number } = {},
): T[] {
  return goals
    .filter((g) => g.discovery_enabled)
    .filter((g) => !g.discovered_at || nowMs - Date.parse(g.discovered_at) > everyMs)
    .slice(0, limit);
}
