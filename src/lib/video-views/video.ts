import type { CandidateSource } from "../candidates";

/** One video as every view returns it; Ön eleme fields are the Kullanıcı's own. */
export type ViewVideo = {
  id: string;
  title: string;
  channelTitle: string;
  durationSeconds: number;
  thumbnailUrl: string | null;
  goalName: string | null;
  score: number | null;
  reason: string | null;
  discovered: boolean;
  /** Geçmiş: first line of the Kullanıcı's Not, if any. */
  noteFirstLine: string | null;
};

export const VIDEO_COLUMNS = "id, channel_id, title, channel_title, duration_seconds, thumbnail_url, source";

export type VideoRow = {
  id: string;
  channel_id: string;
  title: string;
  channel_title: string;
  duration_seconds: number;
  thumbnail_url: string | null;
  source: CandidateSource;
};

export function toViewVideo(
  row: VideoRow,
  analysis: Pick<ViewVideo, "goalName" | "score" | "reason"> & { noteFirstLine?: string | null },
): ViewVideo {
  return {
    id: row.id,
    title: row.title,
    channelTitle: row.channel_title,
    durationSeconds: row.duration_seconds,
    thumbnailUrl: row.thumbnail_url,
    goalName: analysis.goalName,
    score: analysis.score,
    reason: analysis.reason,
    discovered: row.source !== "channel",
    noteFirstLine: analysis.noteFirstLine ?? null,
  };
}
