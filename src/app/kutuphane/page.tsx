import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { VideoGrid } from "@/components/video-grid";
import { getRequestContext } from "@/lib/request-context";
import { listVideos } from "@/lib/video-views";
import { redirect } from "next/navigation";

async function LibraryPageContent() {
  const scope = await getRequestContext();
  if (!scope) redirect("/giris");

  const videos = await listVideos(scope, { name: "kutuphane" });
  const savedIds = new Set(videos.map((v) => v.id));

  return (
    <main className="mx-auto max-w-7xl px-6 py-6">
      <h1 className="text-xl font-semibold">Kütüphane</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-400">Sonra izlemek için kaydettiğin videolar, kaydetme sırasına göre.</p>
      {!videos.length ? (
        <p className="py-16 text-center text-zinc-400">Henüz kayıtlı video yok. Akış&apos;ta veya video sayfasında Kaydet&apos;e bas.</p>
      ) : (
        <VideoGrid videos={videos} save={{ loggedIn: true, savedIds }} />
      )}
    </main>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LibraryPageContent />
    </Suspense>
  );
}
