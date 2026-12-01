import "server-only";
import { db, unwrap } from "./db";

export const MANUAL_PIPELINE_COOLDOWN_MS = 5 * 60_000;

type ProfileRow = { last_manual_refresh_at: string | null };

export async function manualPipelineCooldownSeconds(userId: string): Promise<number> {
  const row = unwrap(
    await db().from("profiles").select("last_manual_refresh_at").eq("id", userId).maybeSingle(),
  ) as ProfileRow | null;
  if (!row?.last_manual_refresh_at) return 0;
  const left = Date.parse(row.last_manual_refresh_at) + MANUAL_PIPELINE_COOLDOWN_MS - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
}

export async function markManualPipelineRun(userId: string): Promise<void> {
  unwrap(
    await db()
      .from("profiles")
      .update({ last_manual_refresh_at: new Date().toISOString() })
      .eq("id", userId),
  );
}
