import { describe, expect, it } from "vitest";
import { selectGoalView } from "./hedef-selection";

describe("selectGoalView", () => {
  it("keeps only videos assigned to the Hedef with a score of at least 50", () => {
    const view = selectGoalView(
      [
        { videoId: "fit", goalId: "a", score: 80 },
        { videoId: "threshold", goalId: "a", score: 50 },
        { videoId: "below", goalId: "a", score: 49 },
        { videoId: "other-goal", goalId: "b", score: 95 },
        { videoId: "no-goal", goalId: null, score: 99 },
      ],
      "a",
    );
    expect(view.map((v) => v.videoId)).toEqual(["fit", "threshold"]);
  });

  it("ranks by score, highest first", () => {
    const view = selectGoalView(
      [
        { videoId: "mid", goalId: "a", score: 70 },
        { videoId: "top", goalId: "a", score: 92 },
        { videoId: "low", goalId: "a", score: 55 },
      ],
      "a",
    );
    expect(view.map((v) => v.videoId)).toEqual(["top", "mid", "low"]);
  });
});
