import "server-only";
import { getUser } from "./auth";
import { db, unwrap, type Goal } from "./db";
import { getProfile } from "./profile";

export type UserScope = { userId: string; isOwner: boolean };

export async function getUserScope(): Promise<UserScope | null> {
  const user = await getUser();
  if (!user) return null;
  const profile = await getProfile(user.id);
  return { userId: user.id, isOwner: profile?.is_owner ?? false };
}

export async function requireUserScope(): Promise<UserScope> {
  const scope = await getUserScope();
  if (!scope) throw new Error("Giriş gerekli");
  return scope;
}

/** Sahip: mevcut user_id boş satırları devralır (tek seferlik migrasyon). */
export async function claimLegacyData(ownerId: string): Promise<void> {
  unwrap(await db().from("goals").update({ user_id: ownerId }).is("user_id", null));
  unwrap(await db().from("channels").update({ user_id: ownerId }).is("user_id", null));
}

export async function listGoalsForScope(scope: UserScope | null): Promise<Pick<Goal, "id" | "name" | "description">[]> {
  let q = db().from("goals").select("id, name, description").order("created_at");
  if (!scope) {
    return unwrap(await q) as Pick<Goal, "id" | "name" | "description">[];
  }
  if (scope.isOwner) {
    return unwrap(await q.or(`user_id.eq.${scope.userId},user_id.is.null`)) as Pick<Goal, "id" | "name" | "description">[];
  }
  return unwrap(await q.eq("user_id", scope.userId)) as Pick<Goal, "id" | "name" | "description">[];
}

export async function listChannelsForScope(scope: UserScope) {
  let q = db().from("channels").select("*").order("title");
  if (scope.isOwner) {
    return unwrap(await q.or(`user_id.eq.${scope.userId},user_id.is.null`));
  }
  return unwrap(await q.eq("user_id", scope.userId));
}