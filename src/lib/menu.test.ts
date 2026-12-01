import { describe, expect, it } from "vitest";
import { isPublicRequest } from "./access";
import { ADD_CHANNEL_HREF, ADD_GOAL_HREF, channelHref, primaryMenu, railMenu, SETTINGS_HREF } from "./menu";

const pathname = (href: string) => new URL(href, "https://hypertube.test").pathname;

describe("sol menü", () => {
  it("shows visitors only the Akış", () => {
    expect(primaryMenu(false).map((item) => item.label)).toEqual(["Akış"]);
    expect(railMenu(false).map((item) => item.label)).toEqual(["Akış"]);
  });

  it("shows a Kullanıcı Akış, Keşfet, Kütüphane and Geçmiş, plus Hedefler and Kanallar on the icon strip", () => {
    expect(primaryMenu(true).map((item) => item.label)).toEqual(["Akış", "Keşfet", "Kütüphane", "Geçmiş"]);
    expect(railMenu(true).map((item) => item.label)).toEqual(["Akış", "Keşfet", "Kütüphane", "Geçmiş", "Hedefler", "Kanallar"]);
  });

  it("links visitors only to pages open to them", () => {
    for (const item of railMenu(false)) expect(isPublicRequest(pathname(item.href))).toBe(true);
  });

  it("keeps every entry only a Kullanıcı sees behind login", () => {
    const visitorHrefs = new Set(railMenu(false).map((item) => item.href));
    const kullaniciOnly = [
      ...railMenu(true)
        .map((item) => item.href)
        .filter((href) => !visitorHrefs.has(href)),
      channelHref("UCsBjURrPoezykLs9EqgamOA"),
      ADD_GOAL_HREF,
      ADD_CHANNEL_HREF,
      SETTINGS_HREF,
    ];
    expect(kullaniciOnly).toHaveLength(9);
    for (const href of kullaniciOnly) expect(isPublicRequest(pathname(href))).toBe(false);
  });
});
