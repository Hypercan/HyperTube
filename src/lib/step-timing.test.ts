import { describe, expect, it } from "vitest";
import { formatStepReport, recordSteps, type TimedStep } from "./step-timing";

function fakeClock(start = 1000) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

describe("recordSteps", () => {
  it("records each step's start, relative to the first, and its wall time", async () => {
    const clock = fakeClock();
    const { time, steps } = recordSteps(clock.now);

    await time("saklama temizliği", async () => clock.advance(300));
    clock.advance(50);
    const result = await time("akış kurma", async () => {
      clock.advance(1200);
      return 7;
    });

    expect(result).toBe(7);
    expect(steps).toEqual([
      { step: "saklama temizliği", depth: 0, startMs: 0, durationMs: 300, failed: false },
      { step: "akış kurma", depth: 0, startMs: 350, durationMs: 1200, failed: false },
    ]);
  });

  it("nests steps under the step they run in, also when siblings run in parallel", async () => {
    const clock = fakeClock();
    const { time, steps } = recordSteps(clock.now);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));

    await time("kanal tarama", async () => {
      const slow = time("kanal A", async () => {
        await gate;
        clock.advance(500);
      });
      const fast = time("kanal B", async () => {
        clock.advance(100);
      }).then(release);
      await Promise.all([slow, fast]);
    });

    expect(steps.map(({ step, depth, durationMs }) => ({ step, depth, durationMs }))).toEqual([
      { step: "kanal tarama", depth: 0, durationMs: 600 },
      { step: "kanal A", depth: 1, durationMs: 600 },
      { step: "kanal B", depth: 1, durationMs: 100 },
    ]);
  });

  it("times a step that throws, marks it failed and rethrows", async () => {
    const clock = fakeClock();
    const { time, steps } = recordSteps(clock.now);

    await expect(
      time("ön eleme partisi 1", async () => {
        clock.advance(90_000);
        throw new Error("503");
      }),
    ).rejects.toThrow("503");

    expect(steps).toEqual([{ step: "ön eleme partisi 1", depth: 0, startMs: 0, durationMs: 90_000, failed: true }]);
  });
});

describe("formatStepReport", () => {
  const step = (name: string, depth: number, startMs: number, durationMs: number, failed = false): TimedStep => ({
    step: name,
    depth,
    startMs,
    durationMs,
    failed,
  });

  it("lists steps indented by nesting, totals repeated kinds and the whole run", () => {
    const report = formatStepReport([
      step("kanal tarama", 0, 0, 5_250),
      step("kanal: Fireship", 1, 0, 2_000),
      step("kanal: Lex Fridman", 1, 2_000, 3_250),
      step("ön eleme", 0, 5_250, 98_000),
      step("ön eleme partisi", 1, 5_250, 4_000),
      step("ön eleme beklemesi", 1, 9_250, 4_000),
      step("ön eleme partisi", 1, 13_250, 90_000, true),
    ]);

    expect(report).toBe(
      [
        "başlangıç    süre  adım",
        "     0.0s    5.3s  kanal tarama",
        "     0.0s    2.0s    kanal: Fireship",
        "     2.0s    3.3s    kanal: Lex Fridman",
        "     5.3s   98.0s  ön eleme",
        "     5.3s    4.0s    ön eleme partisi",
        "     9.3s    4.0s    ön eleme beklemesi",
        "    13.3s   90.0s    ön eleme partisi (hata)",
        "",
        "2 × kanal: 5.3s",
        "2 × ön eleme partisi: 94.0s",
        "",
        "toplam: 103.3s",
      ].join("\n"),
    );
  });

  it("says so when nothing was measured", () => {
    expect(formatStepReport([])).toBe("Ölçülen adım yok.");
  });
});
