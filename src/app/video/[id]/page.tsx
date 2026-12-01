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
import { VideoStudy } from "./video-study";

type VideoWithAnalysis = Video & {
  screenings: { user_id: string; reason: string; score: number; goals: { name: string } | null }[];
};

async function VideoPageContent(props: PageProps<"/video/[id]">) {
  const { id } = await props.params;
  const video = unwrap(
    await db().from("videos").select("*, screenings(user_id, reason, score, goals(name))").eq("id", id).maybeSingle(),
  ) as VideoWithAnalysis | null;
  if (!video) notFound();
  const user = await getUser();
  const isLoggedIn = user !== null;
  const screening = ownScreening(video.screenings, user?.id);
  const canChat = !!(await getRequestContext())?.gemini;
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
            <p className="mt-1 text-sm text-zinc-400">
              {video.channel_title} · {formatDuration(video.duration_seconds)} ·{" "}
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
