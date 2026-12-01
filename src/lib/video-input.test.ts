import { describe, expect, it } from "vitest";
import { parseVideoInput } from "./video-input";

const ID = "dQw4w9WgXcQ";

describe("parseVideoInput", () => {
  it.each([
    ID,
    `https://www.youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/watch?v=${ID}&t=42s&list=PL123`,
    `youtube.com/watch?v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}`,
  ])("%s", (input) => {
    expect(parseVideoInput(input)).toBe(ID);
  });

  it.each(["", "   ", "abc", "https://vimeo.com/123456", "https://www.youtube.com/@lexfridman", "https://www.youtube.com/watch?v=short"])(
    "rejects %j",
    (input) => {
      expect(parseVideoInput(input)).toBeNull();
    },
  );
});
