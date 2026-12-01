import "server-only";
import { db, unwrap } from "./db";

export const MAX_ACTIVE_SESSIONS = 100;
export const SESSION_TTL_MS = 60 * 60 * 1000;

export type SessionGate = "active" | "waiting" | "denied";

export async function purgeExpiredSessions(): Promise<void> {
  unwrap(await db().from("active_sessions").delete().lt("expires_at", new Date().toISOString()));
}

export async function activeSessionCount(): Promise<number> {
  await purgeExpiredSessions();
  const { count, error } = await db().from("active_sessions").select("*", { count: "exact", head: true });
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function sessionGate(userId: string): Promise<SessionGate> {
  await purgeExpiredSessions();
  const active = unwrap(
    await db().from("active_sessions").select("expires_at").eq("user_id", userId).maybeSingle(),
  ) as { expires_at: string } | null;
  if (active && Date.parse(active.expires_at) > Date.now()) return "active";

  const count = await activeSessionCount();
  if (count < MAX_ACTIVE_SESSIONS) return "active";
  return "waiting";
}

export async function acquireSession(userId: string): Promise<SessionGate> {
  const gate = await sessionGate(userId);
  if (gate === "waiting") {
    unwrap(
      await db().from("session_waitlist").upsert({ user_id: userId, joined_at: new Date().toISOString() }),
    );
    return "waiting";
  }
  unwrap(
    await db().from("active_sessions").upsert({
      user_id: userId,
      started_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
    }),
  );
  unwrap(await db().from("session_waitlist").delete().eq("user_id", userId));
  return "active";
}

export async function releaseSession(userId: string): Promise<void> {
  unwrap(await db().from("active_sessions").delete().eq("user_id", userId));
  await admitFromWaitlist();
}

async function admitFromWaitlist(): Promise<void> {
  await purgeExpiredSessions();
  while ((await activeSessionCount()) < MAX_ACTIVE_SESSIONS) {
    const next = unwrap(
      await db().from("session_waitlist").select("user_id").order("joined_at").limit(1).maybeSingle(),
    ) as { user_id: string } | null;
    if (!next) break;
    unwrap(await db().from("session_waitlist").delete().eq("user_id", next.user_id));
    unwrap(
      await db().from("active_sessions").insert({
        user_id: next.user_id,
        started_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + SESSION_TTL_MS).toISOString(),
      }),
    );
  }
}

export async function touchSession(userId: string): Promise<boolean> {
  const row = unwrap(
    await db().from("active_sessions").select("expires_at").eq("user_id", userId).maybeSingle(),
  ) as { expires_at: string } | null;
  if (!row || Date.parse(row.expires_at) <= Date.now()) return false;
  return true;
}