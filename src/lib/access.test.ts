import { describe, expect, it } from "vitest";
import { isPublicRequest } from "./access";

describe("isPublicRequest", () => {
  it("opens the Akış and video pages to visitors", () => {
    expect(isPublicRequest("/")).toBe(true);
    expect(isPublicRequest("/video/CKAZu63z0xI")).toBe(true);
  });

  it("keeps every API route behind login", () => {
    expect(isPublicRequest("/api/videos/CKAZu63z0xI/syllabi")).toBe(false);
    expect(isPublicRequest("/api/videos/CKAZu63z0xI/chat")).toBe(false);
  });

  it("keeps settings, search and everything else behind login", () => {
    expect(isPublicRequest("/ayarlar")).toBe(false);
    expect(isPublicRequest("/ara")).toBe(false);
    expect(isPublicRequest("/videos")).toBe(false);
  });

  it("keeps the sol menü pages behind login", () => {
    for (const path of ["/kesfet", "/kutuphane", "/gecmis", "/hedefler", "/kanallar", "/kanallar/UCsBjURrPoezykLs9EqgamOA", "/ayarlar/hedefler-kanallar"]) {
      expect(isPublicRequest(path)).toBe(false);
    }
  });
});
