/** Ön eleme is per Kullanıcı: a video may carry several, and each Kullanıcı only ever sees their own. */
export function ownScreening<T extends { user_id: string }>(screenings: T[] | null, userId: string | undefined): T | null {
  if (!userId) return null;
  return screenings?.find((s) => s.user_id === userId) ?? null;
}

/**
 * Editing a Hedef makes Ön elemeler stale for the editor only — never another Kullanıcı's.
 * Matches invalidateScreenings(userId) / delete where user_id = editor.
 */
export function screeningsStaleAfterGoalEdit<T extends { user_id: string }>(screenings: T[], editorUserId: string): T[] {
  return screenings.filter((s) => s.user_id === editorUserId);
}
