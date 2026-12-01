import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { SaveButton } from "@/components/save-button";
import { getRequestContext, getUser } from "@/lib/request-context";
import { isSaved } from "@/lib/library-store";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db, unwrap, type Video } from "@/lib/db";
import { formatDuration } from "@/lib/duration";
import { ownScreening } from "@/lib/screening";
import { listChannelsForScope } from "@/lib/tenancy";
import { touchWatchHistory } from "@/lib/watch-history-store";
import { ChannelFollow } from "./channel-follow";
import { VideoStudy } from "./video-study";

async function VideoPageContent(props: PageProps<"/video/[id]">) {
  const { id } = await props.params;
  const video = unwrap(await db().from("videos").select("*").eq("id", id).maybeSingle()) as Video | null;
  if (!video) notFound();
  const user = await getUser();
  const isLoggedIn = user !== null;
  const screeningRow = user
    ? ((unwrap(
        await db()
          .from("screenings")
          .select("user_id, reason, score, goals(name)")
          .eq("video_id", id)
          .eq("user_id", user.id)
          .maybeSingle(),
      ) as { user_id: string; reason: string; score: number; goals: { name: string } | null } | null) ?? undefined)
    : undefined;
  const screening = ownScreening(screeningRow ? [screeningRow] : [], user?.id);
  const scope = await getRequestContext();
  const canChat = !!scope?.gemini;
  const alreadyAdded = scope ? (await listChannelsForScope(scope)).some((c) => c.id === video.channel_id) : false;
  const startSeconds = user ? (await touchWatchHistory(user.id, video.id)).positionSeconds : 0;
  const saved = user ? await isSaved(user.id, video.id) : false;

  return (
    <main className="mx-auto max-w-7xl px-6 py-6">
      <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-300">
        ← Akış
      </Link>
      <VideoStudy
        videoId={video.id}
        loggedIn={isLoggedIn}
        canChat={canChat}
        startSeconds={startSeconds}
        header={
          <div className="mt-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1 className="text-xl font-semibold leading-snug">{video.title}</h1>
              <SaveButton
                videoId={video.id}
                initiallySaved={saved}
                loggedIn={isLoggedIn}
                className="shrink-0 rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 disabled:opacity-50"
              />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-400">
              <span>{video.channel_title}</span>
              {isLoggedIn && (
                <ChannelFollow
                  channelId={video.channel_id}
                  alreadyAdded={alreadyAdded}
                  videoPath={`/video/${video.id}`}
                />
              )}
              <span>· {formatDuration(video.duration_seconds)} ·</span>
              <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer" className="hover:text-zinc-200">
                YouTube&apos;da aç ↗
              </a>
            </p>
            {screening && (
              <p className="mt-3 text-sm text-zinc-300">
                <span className="text-[11px] uppercase tracking-wide text-amber-400/90">HyperTube analizi</span>
                {screening.goals && <span className="text-zinc-500"> · {screening.goals.name}</span>}
                <br />
                {screening.reason}
              </p>
            )}
          </div>
        }
      />
    </main>
  );
}

export default function VideoPage(props: PageProps<"/video/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <VideoPageContent {...props} />
    </Suspense>
  );
}
