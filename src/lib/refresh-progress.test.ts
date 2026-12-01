import { describe, expect, it } from "vitest";
import { advanceRefresh, describeRefresh, startRefresh, viewRefresh, type RefreshEvent } from "./refresh-progress";

const STARTED = "2026-12-01T09:00:00.000Z";

function after(...events: RefreshEvent[]) {
  return events.reduce(advanceRefresh, startRefresh(STARTED));
}

describe("refresh progress", () => {
  it("starts running with every step still waiting", () => {
    const progress = startRefresh(STARTED);
    expect(progress.status).toBe("running");
    expect(describeRefresh(progress)).toBe("kanallar … · keşif … · ön eleme …");
  });

  it("ticks off channels and Keşif, then counts Ön eleme batches against the candidates found", () => {
    const progress = after(
      { type: "channels-scanned", found: 40 },
      { type: "discovery-finished", found: 30, error: null },
      { type: "screening-started", total: 250 },
      { type: "batch-screened", count: 25 },
      { type: "batch-screened", count: 25 },
      { type: "batch-screened", count: 25 },
    );
    expect(progress.status).toBe("running");
    expect(describeRefresh(progress)).toBe("kanallar ✓ · keşif ✓ · ön eleme 75/250");
  });

  it("shows Keşif as skipped without a search key, and as failed with its reason while the run goes on", () => {
    expect(describeRefresh(after({ type: "discovery-skipped" }))).toBe("kanallar … · keşif — · ön eleme …");

    const failed = after({ type: "discovery-finished", found: 0, error: "Gemini şu an yoğun." });
    expect(failed.status).toBe("running");
    expect(describeRefresh(failed)).toBe("kanallar … · keşif ✕ · ön eleme …");
    expect(failed.warnings).toEqual(["Keşif araması yapılamadı: Gemini şu an yoğun."]);
  });

  it("keeps what was screened when Ön eleme stops early", () => {
    const progress = after(
      { type: "screening-started", total: 100 },
      { type: "batch-screened", count: 10 },
      { type: "screening-stopped", error: "Gemini şu an yoğun." },
    );
    expect(progress.status).toBe("running");
    expect(describeRefresh(progress)).toBe("kanallar … · keşif … · ön eleme 10/100");
    expect(progress.warnings).toEqual(["Ön eleme durdu: Gemini şu an yoğun."]);
  });

  it("shows the Akış as soon as the first one is built, and its latest size after each rebuild", () => {
    const early = after(
      { type: "screening-started", total: 250 },
      { type: "batch-screened", count: 10 },
      { type: "feed-built", size: 6 },
    );
    expect(early.status).toBe("running");
    expect(describeRefresh(early)).toBe("kanallar … · keşif … · ön eleme 10/250 · Akış 6 video");

    const rebuilt = [{ type: "batch-screened", count: 25 } as const, { type: "feed-built", size: 18 } as const].reduce(
      advanceRefresh,
      early,
    );
    expect(describeRefresh(rebuilt)).toBe("kanallar … · keşif … · ön eleme 35/250 · Akış 18 video");
  });

  it("finishes once and ignores anything reported afterwards", () => {
    const done = after(
      { type: "channels-scanned", found: 3 },
      { type: "feed-built", size: 4 },
      { type: "finished", at: "2026-12-01T09:01:30.000Z" },
      { type: "feed-built", size: 99 },
      { type: "failed", error: "late", at: "2026-12-01T09:02:00.000Z" },
    );
    expect(done.status).toBe("done");
    expect(done.finishedAt).toBe("2026-12-01T09:01:30.000Z");
    expect(done.error).toBeNull();
    expect(describeRefresh(done)).toBe("kanallar ✓ · keşif … · ön eleme … · Akış 4 video");
  });

  it("fails with the reason the run stopped", () => {
    const failed = after(
      { type: "channels-scanned", found: 3 },
      { type: "failed", error: "YouTube API 403", at: "2026-12-01T09:00:20.000Z" },
    );
    expect(failed.status).toBe("failed");
    expect(failed.error).toBe("YouTube API 403");
    expect(failed.finishedAt).toBe("2026-12-01T09:00:20.000Z");
  });
});

describe("viewRefresh", () => {
  const at = (time: string) => Date.parse(`2026-12-01T${time}.000Z`);

  it("leaves a run that can still be alive as it is", () => {
    const running = after({ type: "channels-scanned", found: 3 });
    expect(viewRefresh(running, at("09:04:30"))).toEqual(running);
  });

  it("reports a run that outlived the serverless limit as interrupted, so a new one can start", () => {
    const running = after({ type: "channels-scanned", found: 3 }, { type: "feed-built", size: 5 });
    const seen = viewRefresh(running, at("09:06:00"));
    expect(seen.status).toBe("failed");
    expect(seen.error).toBe("Yenileme yarıda kesildi; tekrar başlatabilirsin.");
    expect(seen.feedSize).toBe(5);
  });

  it("never touches a finished run", () => {
    const done = after({ type: "finished", at: "2026-12-01T09:01:00.000Z" });
    expect(viewRefresh(done, at("12:00:00"))).toEqual(done);
  });
});
