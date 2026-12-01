import { describe, expect, it } from "vitest";
import { selectLibraryView } from "./kutuphane-selection";

describe("selectLibraryView", () => {
  it("keeps only the Kullanıcı's own saves", () => {
    const view = selectLibraryView(
      [
        { videoId: "mine-old", userId: "a", savedAt: "2026-12-01T10:00:00.000Z" },
        { videoId: "theirs", userId: "b", savedAt: "2026-12-01T12:00:00.000Z" },
        { videoId: "mine-new", userId: "a", savedAt: "2026-12-01T11:00:00.000Z" },
      ],
      "a",
    );
    expect(view.map((v) => v.videoId)).toEqual(["mine-new", "mine-old"]);
  });

  it("orders by save time, newest first", () => {
    const view = selectLibraryView(
      [
        { videoId: "mid", userId: "a", savedAt: "2026-12-01T10:00:00.000Z" },
        { videoId: "new", userId: "a", savedAt: "2026-12-01T12:00:00.000Z" },
        { videoId: "old", userId: "a", savedAt: "2026-12-01T08:00:00.000Z" },
      ],
      "a",
    );
    expect(view.map((v) => v.videoId)).toEqual(["new", "mid", "old"]);
  });
});
