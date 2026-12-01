import { DEFAULT_FEED_OPTIONS } from "../feed";

/** A Hedef's view: every Ön eleme assigned to it that would qualify for the Akış, best first. */
export function selectGoalView<T extends { goalId: string | null; score: number }>(screened: T[], goalId: string): T[] {
  return screened
    .filter((s) => s.goalId === goalId && s.score >= DEFAULT_FEED_OPTIONS.minScore)
    .sort((a, b) => b.score - a.score);
}
