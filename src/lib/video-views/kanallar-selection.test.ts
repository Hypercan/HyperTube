import { describe, expect, it } from "vitest";
import { selectChannelsView } from "./kanallar-selection";

describe("selectChannelsView", () => {
  it("keeps only videos from the Kullanıcı's Kaynak kanallar", () => {
    const view = selectChannelsView(
      [
        { id: "mine-a", channelId: "ch-a", publishedAt: "2026-01-02T00:00:00Z", score: 10 },
        { id: "other", channelId: "ch-other", publishedAt: "2026-01-03T00:00:00Z", score: 99 },
        { id: "mine-b", channelId: "ch-b", publishedAt: "2026-01-01T00:00:00Z", score: 80 },
      ],
      ["ch-a", "ch-b"],
    );
    expect(view.map((v) => v.id)).toEqual(["mine-a", "mine-b"]);
  });

  it("orders by published date, newest first", () => {
    const view = selectChannelsView(
      [
        { id: "old", channelId: "ch", publishedAt: "2025-06-01T12:00:00Z", score: 90 },
        { id: "new", channelId: "ch", publishedAt: "2026-03-15T08:00:00Z", score: 20 },
        { id: "mid", channelId: "ch", publishedAt: "2026-01-10T00:00:00Z", score: 50 },
      ],
      ["ch"],
    );
    expect(view.map((v) => v.id)).toEqual(["new", "mid", "old"]);
  });

  it("does not drop videos by Ön eleme score", () => {
    const view = selectChannelsView(
      [
        { id: "low", channelId: "ch", publishedAt: "2026-02-01T00:00:00Z", score: 5 },
        { id: "none", channelId: "ch", publishedAt: "2026-02-02T00:00:00Z", score: null },
      ],
      ["ch"],
    );
    expect(view.map((v) => v.id)).toEqual(["none", "low"]);
  });
});
