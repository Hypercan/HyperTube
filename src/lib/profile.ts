import "server-only";
import { db, unwrap } from "./db";
import { ownerEmail } from "./supabase/env";
import { claimLegacyData } from "./tenancy";

export type Profile = { id: string; email: string; is_owner: boolean };

/** OAuth sonrası: sahip e-postası eşleşirse işaretle. */
export async function syncOwnerProfile(userId: string, email: string | undefined): Promise<void> {
  const normalized = (email ?? "").trim().toLowerCase();
  const owner = ownerEmail();
  if (!normalized || normalized !== owner) return;
  unwrap(await db().from("profiles").update({ is_owner: true }).eq("id", userId));
  await claimLegacyData(userId);
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const row = unwrap(
    await db().from("profiles").select("id, email, is_owner").eq("id", userId).maybeSingle(),
  ) as Profile | null;
  return row;
}