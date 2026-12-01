type Step = { status: "waiting" | "done" | "skipped" | "failed"; found: number };

export type RefreshProgress = {
  status: "running" | "done" | "failed";
  startedAt: string;
  finishedAt: string | null;
  channels: Step;
  discovery: Step;
  screening: { screened: number; total: number | null };
  /** Size of the latest Akış built in this run; it is built early and again at the end. */
  feedSize: number | null;
  /** Steps that went wrong without stopping the run. */
  warnings: string[];
  error: string | null;
};

export type RefreshEvent =
  | { type: "channels-scanned"; found: number }
  | { type: "discovery-skipped" }
  | { type: "discovery-finished"; found: number; error: string | null }
  | { type: "screening-started"; total: number }
  | { type: "batch-screened"; count: number }
  | { type: "screening-stopped"; error: string }
  | { type: "feed-built"; size: number }
  | { type: "finished"; at: string }
  | { type: "failed"; error: string; at: string };

export function startRefresh(at: string): RefreshProgress {
  return {
    status: "running",
    startedAt: at,
    finishedAt: null,
    channels: { status: "waiting", found: 0 },
    discovery: { status: "waiting", found: 0 },
    screening: { screened: 0, total: null },
    feedSize: null,
    warnings: [],
    error: null,
  };
}

export function advanceRefresh(progress: RefreshProgress, event: RefreshEvent): RefreshProgress {
  if (progress.status !== "running") return progress;
  switch (event.type) {
    case "channels-scanned":
      return { ...progress, channels: { status: "done", found: event.found } };
    case "discovery-skipped":
      return { ...progress, discovery: { status: "skipped", found: 0 } };
    case "discovery-finished":
      return event.error
        ? {
            ...progress,
            discovery: { status: "failed", found: event.found },
            warnings: [...progress.warnings, `Keşif araması yapılamadı: ${event.error}`],
          }
        : { ...progress, discovery: { status: "done", found: event.found } };
    case "screening-started":
      return { ...progress, screening: { screened: 0, total: event.total } };
    case "batch-screened":
      return { ...progress, screening: { ...progress.screening, screened: progress.screening.screened + event.count } };
    case "screening-stopped":
      return { ...progress, warnings: [...progress.warnings, `Ön eleme durdu: ${event.error}`] };
    case "feed-built":
      return { ...progress, feedSize: event.size };
    case "finished":
      return { ...progress, status: "done", finishedAt: event.at };
    case "failed":
      return { ...progress, status: "failed", finishedAt: event.at, error: event.error };
  }
}

/** Just past the refresh route's maxDuration (300 s): a run still "running" after this was killed by the platform. */
const STALE_AFTER_MS = 310_000;

/** The stored progress as the page should see it at `now`. */
export function viewRefresh(progress: RefreshProgress, now: number): RefreshProgress {
  if (progress.status !== "running" || now - Date.parse(progress.startedAt) <= STALE_AFTER_MS) return progress;
  return { ...progress, status: "failed", error: "Yenileme yarıda kesildi; tekrar başlatabilirsin." };
}

const MARKS: Record<Step["status"], string> = { waiting: "…", done: "✓", skipped: "—", failed: "✕" };

/** One line for the page, e.g. "kanallar ✓ · keşif ✓ · ön eleme 75/250". */
export function describeRefresh(progress: RefreshProgress): string {
  const { screened, total } = progress.screening;
  return [
    `kanallar ${MARKS[progress.channels.status]}`,
    `keşif ${MARKS[progress.discovery.status]}`,
    `ön eleme ${total === null ? "…" : `${screened}/${total}`}`,
    ...(progress.feedSize === null ? [] : [`Akış ${progress.feedSize} video`]),
  ].join(" · ");
}
