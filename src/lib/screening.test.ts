import { describe, expect, it } from "vitest";
import { ownScreening } from "./screening";

const ayse = { user_id: "ayse", score: 90, reason: "Ayşe'nin hedefine uygun" };
const mehmet = { user_id: "mehmet", score: 20, reason: "Mehmet'in hedefleriyle ilgisiz" };

describe("ownScreening", () => {
  it("picks the Kullanıcı's own Ön eleme when others screened the same video", () => {
    expect(ownScreening([mehmet, ayse], "ayse")).toBe(ayse);
    expect(ownScreening([mehmet, ayse], "mehmet")).toBe(mehmet);
  });

  it("never falls back to another Kullanıcı's Ön eleme", () => {
    expect(ownScreening([mehmet], "ayse")).toBeNull();
  });

  it("shows visitors no Ön eleme", () => {
    expect(ownScreening([ayse, mehmet], undefined)).toBeNull();
  });

  it("handles a video nobody screened", () => {
    expect(ownScreening([], "ayse")).toBeNull();
    expect(ownScreening(null, "ayse")).toBeNull();
  });
});
