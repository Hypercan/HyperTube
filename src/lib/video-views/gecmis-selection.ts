/** Geçmiş listesi: en yeni açılan önce; isteğe bağlı olarak yalnızca Notu olanlar. */
export function selectGecmis<T extends { openedAt: string; noteFirstLine: string | null }>(
  entries: T[],
  { onlyWithNotes }: { onlyWithNotes: boolean },
): T[] {
  const filtered = onlyWithNotes ? entries.filter((e) => !!e.noteFirstLine) : entries;
  return [...filtered].sort((a, b) => b.openedAt.localeCompare(a.openedAt));
}
