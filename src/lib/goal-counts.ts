/** Count Ön eleme rows per Hedef (videos assigned to that Hedef for this Kullanıcı). */
export function videoCountsByGoal(rows: { goal_id: string | null }[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    if (!row.goal_id) continue;
    counts.set(row.goal_id, (counts.get(row.goal_id) ?? 0) + 1);
  }
  return counts;
}
