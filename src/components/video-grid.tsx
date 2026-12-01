import { VideoCard } from "@/components/video-card";
import type { ViewVideo } from "@/lib/video-views/video";

export function VideoGrid({ videos }: { videos: ViewVideo[] }) {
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
          goalName={video.goalName}
          text={video.reason}
          score={video.score}
          badge={video.discovered ? "Keşif" : undefined}
        />
      ))}
    </ul>
  );
}
