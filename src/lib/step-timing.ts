import { AsyncLocalStorage } from "node:async_hooks";

/** Wraps one step of a job so its wall time can be measured; the job behaves the same without it. */
export type StepTimer = <T>(step: string, run: () => Promise<T>) => Promise<T>;

export type TimedStep = { step: string; depth: number; startMs: number; durationMs: number; failed: boolean };

export function recordSteps(now: () => number = () => performance.now()): { time: StepTimer; steps: TimedStep[] } {
  const steps: TimedStep[] = [];
  const depth = new AsyncLocalStorage<number>();
  let origin: number | undefined;

  const time: StepTimer = async (step, run) => {
    const start = now();
    origin ??= start;
    const level = depth.getStore() ?? 0;
    const entry: TimedStep = { step, depth: level, startMs: start - origin, durationMs: 0, failed: false };
    steps.push(entry);
    try {
      return await depth.run(level + 1, run);
    } catch (error) {
      entry.failed = true;
      throw error;
    } finally {
      entry.durationMs = now() - start;
    }
  };

  return { time, steps };
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

/** One line per step in start order; steps named "kind: detail" (or repeated) are also totalled per kind. */
export function formatStepReport(steps: TimedStep[]): string {
  if (!steps.length) return "Ölçülen adım yok.";

  const rows = steps.map(
    (s) =>
      `${seconds(s.startMs).padStart(9)}  ${seconds(s.durationMs).padStart(6)}  ${"  ".repeat(s.depth)}${s.step}${s.failed ? " (hata)" : ""}`,
  );

  const kinds = new Map<string, { count: number; ms: number }>();
  for (const s of steps) {
    const kind = s.step.split(": ")[0];
    const total = kinds.get(kind) ?? { count: 0, ms: 0 };
    kinds.set(kind, { count: total.count + 1, ms: total.ms + s.durationMs });
  }
  const repeated = [...kinds].filter(([, t]) => t.count > 1).map(([kind, t]) => `${t.count} × ${kind}: ${seconds(t.ms)}`);

  const end = Math.max(...steps.map((s) => s.startMs + s.durationMs));
  return [
    `${"başlangıç".padStart(9)}  ${"süre".padStart(6)}  adım`,
    ...rows,
    ...(repeated.length ? ["", ...repeated] : []),
    "",
    `toplam: ${seconds(end)}`,
  ].join("\n");
}
