import "server-only";
import { db, unwrap } from "./db";
import { MANUAL_PIPELINE_COOLDOWN_MS, manualPipelineCooldownSeconds, markManualPipelineRun } from "./pipeline-cooldown";
import { runDailyPipeline } from "./pipeline";
import { advanceRefresh, startRefresh, viewRefresh, type RefreshEvent, type RefreshProgress } from "./refresh-progress";
import type { RequestContext } from "./request-context";

/** Leaves the Akış rebuild and the last progress write inside the refresh route's maxDuration (300 s). */
const BACKGROUND_BUDGET_MS = 270_000;

export type RefreshStatus = { progress: RefreshProgress | null; cooldownSeconds: number };

async function saveProgress(userId: string, progress: RefreshProgress): Promise<void> {
  unwrap(await db().from("refresh_progress").upsert({ user_id: userId, progress, updated_at: new Date().toISOString() }));
}

export async function refreshStatus(userId: string): Promise<RefreshStatus> {
  const [row, cooldownSeconds] = await Promise.all([
    db().from("refresh_progress").select("progress").eq("user_id", userId).maybeSingle(),
    manualPipelineCooldownSeconds(userId),
  ]);
  const stored = (unwrap(row) as { progress: RefreshProgress } | null)?.progress;
  return { progress: stored ? viewRefresh(stored, Date.now()) : null, cooldownSeconds };
}

/** Starts a manual Akış yenileme through `schedule` (Next's `after`) and returns at once; a running one is left alone. */
export async function startManualRefresh(
  ctx: RequestContext,
  schedule: (job: () => Promise<void>) => void,
): Promise<RefreshStatus | { error: string }> {
  if (!ctx.gemini) return { error: "Kendi Akış'ın için önce Gemini anahtarını kaydet." };
  const current = await refreshStatus(ctx.userId);
  if (current.progress?.status === "running") return current;
  if (current.cooldownSeconds > 0) {
    return { error: `Akış yenilemesi için ${Math.ceil(current.cooldownSeconds / 60)} dakika beklemen gerek.` };
  }

  const progress = startRefresh(new Date().toISOString());
  await Promise.all([markManualPipelineRun(ctx.userId), saveProgress(ctx.userId, progress)]);
  schedule(() => runInBackground(ctx, progress));
  return { progress, cooldownSeconds: MANUAL_PIPELINE_COOLDOWN_MS / 1000 };
}

async function runInBackground(ctx: RequestContext, initial: RefreshProgress): Promise<void> {
  let progress = initial;
  let writes = Promise.resolve();
  const report = (event: RefreshEvent) => {
    progress = advanceRefresh(progress, event);
    const snapshot = progress;
    writes = writes
      .then(() => saveProgress(ctx.userId, snapshot))
      .catch((error: unknown) => console.error(`Akış yenileme ilerlemesi yazılamadı (${ctx.userId})`, error));
  };

  try {
    await runDailyPipeline({ budgetMs: BACKGROUND_BUDGET_MS, ctx, onProgress: report });
    report({ type: "finished", at: new Date().toISOString() });
  } catch (error) {
    console.error(`Akış yenileme yarıda kaldı (${ctx.userId})`, error);
    const message = error instanceof Error ? error.message : String(error);
    report({ type: "failed", error: `Yenileme yarıda kaldı: ${message.slice(0, 200)}`, at: new Date().toISOString() });
  }
  await writes;
}
