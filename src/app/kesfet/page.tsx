import { Suspense } from "react";
import Link from "next/link";
import { Loading } from "@/components/loading";
import { VideoGrid } from "@/components/video-grid";
import { GOALS, SETTINGS_HREF } from "@/lib/menu";
import { getRequestContext } from "@/lib/request-context";
import { anyDiscoveryEnabled, kesfetEmptyReason, listVideos } from "@/lib/video-views";
import { redirect } from "next/navigation";

async function KesfetPageContent() {
  const scope = await getRequestContext();
  if (!scope) redirect("/giris");

  const [videos, discoveryOn] = await Promise.all([listVideos(scope, { name: "kesfet" }), anyDiscoveryEnabled(scope)]);
  const reason = kesfetEmptyReason({
    videoCount: videos.length,
    hasYoutubeSearch: !!scope.youtubeSearch,
    anyDiscoveryEnabled: discoveryOn,
  });

  return (
    <main className="mx-auto max-w-7xl px-6 pb-6">
      <div className="mb-6 pt-6">
        <h1 className="text-xl font-semibold">Keşfet</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Hedeflerine hizmet eden, henüz Kaynak kanalın olmayan kanalların videoları — yeni kanal bulmak için.
        </p>
      </div>

      {reason === "no-youtube-key" ? (
        <Empty>
          Keşif araması için YouTube API anahtarı gerekir.{" "}
          <Link href={SETTINGS_HREF} className="text-amber-400 underline">
            Ayarlar&apos;dan ekle
          </Link>
          .
        </Empty>
      ) : reason === "discovery-off" ? (
        <Empty>
          Tüm Hedeflerinde Keşif araması kapalı.{" "}
          <Link href={GOALS.href} className="text-amber-400 underline">
            Hedefler&apos;den aç
          </Link>
          .
        </Empty>
      ) : !videos.length ? (
        <Empty>
          Henüz keşfedilecek video yok. Akış&apos;ı yenileyince Keşif araması yeni kanallar getirir.{" "}
          <Link href={SETTINGS_HREF} className="text-amber-400 underline">
            Ayarlar&apos;dan yenile
          </Link>
          .
        </Empty>
      ) : (
        <VideoGrid videos={videos} />
      )}
    </main>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="mx-auto max-w-xl py-16 text-center text-zinc-400">{children}</p>;
}

export default function KesfetPage() {
  return (
    <Suspense fallback={<Loading />}>
      <KesfetPageContent />
    </Suspense>
  );
}
