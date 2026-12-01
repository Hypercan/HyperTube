import { VideoCard } from "@/components/video-card";
import type { ViewVideo } from "@/lib/video-views/video";

export function VideoGrid({
  videos,
  scoreAsBadge = false,
  save,
}: {
  videos: ViewVideo[];
  scoreAsBadge?: boolean;
  /** When set, each card gets a Kaydet toggle; `savedIds` is this Kullanıcı's Kütüphane. */
  save?: { loggedIn: boolean; savedIds: Set<string> };
}) {
  return (
    <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          id={video.id}
          title={video.title}
          channelTitle={video.channelTitle}
          durationSeconds={video.durationSeconds}
          thumbnailUrl={video.thumbnailUrl}
          goalName={scoreAsBadge ? undefined : video.goalName}
          text={scoreAsBadge ? null : video.reason}
          score={scoreAsBadge ? null : video.score}
          badge={scoreAsBadge ? (video.score != null ? String(video.score) : undefined) : video.discovered ? "Keşif" : undefined}
          save={save ? { loggedIn: save.loggedIn, saved: save.savedIds.has(video.id) } : undefined}
        />
      ))}
    </ul>
  );
}
