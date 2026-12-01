import { describe, expect, it } from "vitest";
import { ownScreening, screeningsStaleAfterGoalEdit } from "./screening";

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

describe("screeningsStaleAfterGoalEdit", () => {
  it("invalidates only the editor's Ön elemeler when they edit a Hedef", () => {
    const ayseOther = { user_id: "ayse", score: 70, reason: "Başka video" };
    expect(screeningsStaleAfterGoalEdit([ayse, mehmet, ayseOther], "ayse")).toEqual([ayse, ayseOther]);
  });

  it("leaves every other Kullanıcı's Ön eleme untouched", () => {
    expect(screeningsStaleAfterGoalEdit([ayse, mehmet], "ayse")).toEqual([ayse]);
    expect(screeningsStaleAfterGoalEdit([ayse, mehmet], "mehmet")).toEqual([mehmet]);
  });
});
