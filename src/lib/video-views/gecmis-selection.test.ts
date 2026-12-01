import { describe, expect, it } from "vitest";
import { selectGecmis } from "./gecmis-selection";

describe("selectGecmis", () => {
  it("orders by openedAt, newest first", () => {
    const view = selectGecmis(
      [
        { videoId: "old", openedAt: "2026-12-01T10:00:00.000Z", noteFirstLine: null },
        { videoId: "new", openedAt: "2026-12-01T12:00:00.000Z", noteFirstLine: "Özet" },
        { videoId: "mid", openedAt: "2026-12-01T11:00:00.000Z", noteFirstLine: null },
      ],
      { onlyWithNotes: false },
    );
    expect(view.map((v) => v.videoId)).toEqual(["new", "mid", "old"]);
  });

  it("keeps only entries that have a Not first line when onlyWithNotes is set", () => {
    const view = selectGecmis(
      [
        { videoId: "with-note", openedAt: "2026-12-01T12:00:00.000Z", noteFirstLine: "İlk satır" },
        { videoId: "empty-note", openedAt: "2026-12-01T11:30:00.000Z", noteFirstLine: "" },
        { videoId: "no-note", openedAt: "2026-12-01T11:00:00.000Z", noteFirstLine: null },
      ],
      { onlyWithNotes: true },
    );
    expect(view.map((v) => v.videoId)).toEqual(["with-note"]);
  });
});
