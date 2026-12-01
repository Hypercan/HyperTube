/** Kütüphane: this Kullanıcı's saves only, newest save first. No status or Hedef. */
export function selectLibraryView<T extends { userId: string; savedAt: string }>(entries: T[], userId: string): T[] {
  return entries
    .filter((e) => e.userId === userId)
    .sort((a, b) => (a.savedAt < b.savedAt ? 1 : a.savedAt > b.savedAt ? -1 : 0));
}
