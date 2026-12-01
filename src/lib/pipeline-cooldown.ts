import "server-only";
import { db, unwrap } from "./db";

export const MANUAL_PIPELINE_COOLDOWN_MS = 5 * 60_000;

type SingletonRow = { last_manual_pipeline_at: string | null };

export async function manualPipelineCooldownSeconds(): Promise<number> {
  const row = unwrap(
    await db().from("app_singleton").select("last_manual_pipeline_at").eq("id", 1).maybeSingle(),
  ) as SingletonRow | null;
  if (!row?.last_manual_pipeline_at) return 0;
  const left = Date.parse(row.last_manual_pipeline_at) + MANUAL_PIPELINE_COOLDOWN_MS - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
}

export async function markManualPipelineRun(): Promise<void> {
  unwrap(
    await db()
      .from("app_singleton")
      .update({ last_manual_pipeline_at: new Date().toISOString() })
      .eq("id", 1),
  );
}