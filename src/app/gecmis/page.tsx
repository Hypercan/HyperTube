import Link from "next/link";
import { Suspense } from "react";
import { Chip } from "@/components/chip";
import { Loading } from "@/components/loading";
import { formatDuration } from "@/lib/duration";
import { getRequestContext } from "@/lib/request-context";
import { listVideos } from "@/lib/video-views";
import { deleteFromGecmis } from "./actions";
import { redirect } from "next/navigation";

async function GecmisPageContent(props: PageProps<"/gecmis">) {
  const scope = await getRequestContext();
  if (!scope) redirect("/giris");

  const params = await props.searchParams;
  const onlyWithNotes = params.not === "1";
  const videos = await listVideos(scope, { name: "gecmis", onlyWithNotes });

  return (
    <main className="mx-auto max-w-7xl px-6 py-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Geçmiş</h1>
          <p className="mt-1 text-sm text-zinc-400">Açtığın videolar, en yeniden eskiye.</p>
        </div>
        <div className="flex gap-2 text-sm">
          <Chip href="/gecmis" active={!onlyWithNotes}>
            Tümü
          </Chip>
          <Chip href="/gecmis?not=1" active={onlyWithNotes}>
            Yalnızca notu olanlar
          </Chip>
        </div>
      </div>

      {!videos.length ? (
        <p className="py-24 text-center text-zinc-400">
          {onlyWithNotes ? "Notu olan Geçmiş videosu yok." : "Henüz Geçmiş yok. Bir video açınca burada görünür."}
        </p>
      ) : (
        <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {videos.map((video) => (
            <li key={video.id}>
              <Link href={`/video/${video.id}`} className="group block">
                <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900">
                  {video.thumbnailUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- YouTube images must be shown unmodified
                    <img src={video.thumbnailUrl} alt="" className="size-full object-cover transition group-hover:opacity-90" />
                  )}
                  <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-xs">
                    {formatDuration(video.durationSeconds)}
                  </span>
                </div>
                <h3 className="mt-3 line-clamp-2 font-medium leading-snug group-hover:text-amber-300">{video.title}</h3>
                <p className="mt-1 text-sm text-zinc-400">{video.channelTitle}</p>
              </Link>
              {video.noteFirstLine && (
                <p className="mt-2 line-clamp-2 text-sm text-zinc-300">{video.noteFirstLine}</p>
              )}
              <form action={deleteFromGecmis} className="mt-2">
                <input type="hidden" name="videoId" value={video.id} />
                <button type="submit" className="text-xs text-zinc-500 underline hover:text-zinc-300">
                  Geçmişten sil
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default function GecmisPage(props: PageProps<"/gecmis">) {
  return (
    <Suspense fallback={<Loading />}>
      <GecmisPageContent {...props} />
    </Suspense>
  );
}
