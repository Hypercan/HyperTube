import { describe, expect, it } from "vitest";
import { kesfetEmptyReason, selectKesfetView } from "./kesfet-selection";

describe("selectKesfetView", () => {
  it("keeps Ön elemeden geçmiş, Hedefe hizmet eden videos whose channel is not a Kaynak kanal", () => {
    const view = selectKesfetView(
      [
        { videoId: "discover", channelId: "new", goalId: "a", score: 80 },
        { videoId: "owned-channel", channelId: "mine", goalId: "a", score: 90 },
        { videoId: "below", channelId: "new", goalId: "a", score: 49 },
        { videoId: "no-goal", channelId: "new", goalId: null, score: 99 },
        { videoId: "threshold", channelId: "other", goalId: "b", score: 50 },
      ],
      new Set(["mine"]),
    );
    expect(view.map((v) => v.videoId)).toEqual(["discover", "threshold"]);
  });

  it("excludes every Kaynak kanal the Kullanıcı added", () => {
    const view = selectKesfetView(
      [
        { videoId: "a", channelId: "c1", goalId: "g", score: 70 },
        { videoId: "b", channelId: "c2", goalId: "g", score: 85 },
        { videoId: "c", channelId: "c3", goalId: "g", score: 60 },
      ],
      new Set(["c1", "c3"]),
    );
    expect(view.map((v) => v.videoId)).toEqual(["b"]);
  });

  it("ranks by score, highest first", () => {
    const view = selectKesfetView(
      [
        { videoId: "mid", channelId: "x", goalId: "a", score: 70 },
        { videoId: "top", channelId: "y", goalId: "a", score: 92 },
        { videoId: "low", channelId: "z", goalId: "a", score: 55 },
      ],
      new Set(),
    );
    expect(view.map((v) => v.videoId)).toEqual(["top", "mid", "low"]);
  });
});

describe("kesfetEmptyReason", () => {
  it("points to the missing YouTube key when Keşif araması cannot run", () => {
    expect(kesfetEmptyReason({ videoCount: 0, hasYoutubeSearch: false, anyDiscoveryEnabled: true })).toBe("no-youtube-key");
  });

  it("points to Hedef settings when every Keşif araması is off", () => {
    expect(kesfetEmptyReason({ videoCount: 0, hasYoutubeSearch: true, anyDiscoveryEnabled: false })).toBe("discovery-off");
  });

  it("is silent when Keşfet already has videos", () => {
    expect(kesfetEmptyReason({ videoCount: 3, hasYoutubeSearch: false, anyDiscoveryEnabled: false })).toBeNull();
  });
});
