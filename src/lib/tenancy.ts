import "server-only";
import { db, unwrap, type Goal, type ManagedGoal } from "./db";
import { videoCountsByGoal } from "./goal-counts";

type UserScope = { userId: string; isOwner: boolean };

/** Sahip: mevcut user_id boş satırları devralır (tek seferlik migrasyon). */
export async function claimLegacyData(ownerId: string): Promise<void> {
  unwrap(await db().from("goals").update({ user_id: ownerId }).is("user_id", null));
}

export async function listGoalsForScope(scope: UserScope | null): Promise<Pick<Goal, "id" | "name" | "description">[]> {
  const q = db().from("goals").select("id, name, description").order("created_at");
  if (!scope) {
    return unwrap(await q) as Pick<Goal, "id" | "name" | "description">[];
  }
  if (scope.isOwner) {
    return unwrap(await q.or(`user_id.eq.${scope.userId},user_id.is.null`)) as Pick<Goal, "id" | "name" | "description">[];
  }
  return unwrap(await q.eq("user_id", scope.userId)) as Pick<Goal, "id" | "name" | "description">[];
}

export async function listManagedGoals(userId: string): Promise<ManagedGoal[]> {
  const goals = unwrap(
    await db()
      .from("goals")
      .select("id, name, description, discovery_enabled")
      .eq("user_id", userId)
      .order("created_at"),
  ) as (Goal & { discovery_enabled: boolean })[];
  if (!goals.length) return [];

  const rows = unwrap(
    await db().from("screenings").select("goal_id").eq("user_id", userId).not("goal_id", "is", null),
  ) as { goal_id: string }[];
  const counts = videoCountsByGoal(rows);
  return goals.map((g) => ({ ...g, videoCount: counts.get(g.id) ?? 0 }));
}

export async function listChannelsForScope(scope: UserScope) {
  return unwrap(await db().from("channels").select("*").order("title").eq("user_id", scope.userId));
}
