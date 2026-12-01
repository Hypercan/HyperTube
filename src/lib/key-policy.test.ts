import { describe, expect, it } from "vitest";
import { resolveKeys } from "./key-policy";

const server = { gemini: () => "server-gemini", youtube: () => "server-youtube" };
const none = { gemini: null, youtube: null };

describe("resolveKeys", () => {
  it("uses a Kullanıcı's own keys for everything", () => {
    expect(resolveKeys({ stored: { gemini: "my-gemini", youtube: "my-youtube" }, isOwner: false, server })).toEqual({
      gemini: "my-gemini",
      youtube: "my-youtube",
      youtubeSearch: "my-youtube",
    });
  });

  it("gives the Sahip the server keys when none are stored", () => {
    expect(resolveKeys({ stored: none, isOwner: true, server })).toEqual({
      gemini: "server-gemini",
      youtube: "server-youtube",
      youtubeSearch: "server-youtube",
    });
  });

  it("lets other Kullanıcılar spend only cheap YouTube metadata on the server key", () => {
    expect(resolveKeys({ stored: none, isOwner: false, server })).toEqual({
      gemini: null,
      youtube: "server-youtube",
      youtubeSearch: null,
    });
  });

  it("keeps search off the server quota for a Kullanıcı with only a Gemini key", () => {
    expect(resolveKeys({ stored: { gemini: "my-gemini", youtube: null }, isOwner: false, server })).toEqual({
      gemini: "my-gemini",
      youtube: "server-youtube",
      youtubeSearch: null,
    });
  });

  it("never reads the server Gemini key unless the Sahip needs it", () => {
    const strict = { gemini: () => expect.unreachable("server Gemini read"), youtube: () => "server-youtube" };
    expect(resolveKeys({ stored: none, isOwner: false, server: strict }).gemini).toBeNull();
    expect(resolveKeys({ stored: { gemini: "mine", youtube: null }, isOwner: true, server: strict }).gemini).toBe("mine");
  });
});
