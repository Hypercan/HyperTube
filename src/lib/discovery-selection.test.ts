import { describe, expect, it } from "vitest";
import { goalsDueForDiscovery } from "./discovery-selection";

const now = Date.parse("2026-12-01T12:00:00Z");
const recent = new Date(now - 3600_000).toISOString();
const stale = new Date(now - 25 * 3600_000).toISOString();

function goal(
  id: string,
  opts: { discovery_enabled?: boolean; discovered_at?: string | null } = {},
) {
  return {
    id,
    discovery_enabled: opts.discovery_enabled ?? true,
    discovered_at: opts.discovered_at === undefined ? null : opts.discovered_at,
  };
}

describe("goalsDueForDiscovery", () => {
  it("skips Hedefler whose Keşif araması is off", () => {
    const due = goalsDueForDiscovery(
      [goal("on"), goal("off", { discovery_enabled: false }), goal("also-on", { discovered_at: stale })],
      now,
    );
    expect(due.map((g) => g.id)).toEqual(["on", "also-on"]);
  });

  it("skips Hedefler discovered recently even when Keşif is on", () => {
    const due = goalsDueForDiscovery([goal("fresh", { discovered_at: recent }), goal("ready", { discovered_at: stale })], now);
    expect(due.map((g) => g.id)).toEqual(["ready"]);
  });

  it("never picks a kapalı Hedef even when its last Keşif is stale", () => {
    const due = goalsDueForDiscovery([goal("closed", { discovery_enabled: false, discovered_at: stale })], now);
    expect(due).toEqual([]);
  });
});
