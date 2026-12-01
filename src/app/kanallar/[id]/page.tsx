import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Loading } from "@/components/loading";
import { VideoGrid } from "@/components/video-grid";
import { CHANNELS } from "@/lib/menu";
import { getRequestContext } from "@/lib/request-context";
import { listChannelsForScope } from "@/lib/tenancy";
import { listVideos } from "@/lib/video-views";

async function KanalPageContent(props: PageProps<"/kanallar/[id]">) {
  const { id } = await props.params;
  const scope = await getRequestContext();
  if (!scope) redirect("/giris");

  const channels = await listChannelsForScope(scope);
  const channel = channels.find((c) => c.id === id);
  if (!channel) notFound();

  const videos = await listVideos(scope, { name: "kanal", channelId: channel.id });

  return (
    <main className="mx-auto max-w-7xl px-6 py-8">
      <Link href={CHANNELS.href} className="text-sm text-zinc-500 hover:text-zinc-300">
        ← Kanallar
      </Link>
      <div className="mt-4 mb-8 flex items-center gap-4">
        <Avatar src={channel.thumbnail_url} name={channel.title} className="size-14" />
        <div>
          <h1 className="text-xl font-semibold">{channel.title}</h1>
          <p className="text-sm text-zinc-400">
            {channel.handle ?? channel.id} · en yeniden eskiye; Ön eleme puanı rozet
          </p>
        </div>
      </div>
      {!videos.length ? (
        <p className="text-sm text-zinc-500">Bu kanal için henüz video yok. Akış&apos;ı yenileyince adaylar gelir.</p>
      ) : (
        <VideoGrid videos={videos} scoreAsBadge />
      )}
    </main>
  );
}

export default function KanalPage(props: PageProps<"/kanallar/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <KanalPageContent {...props} />
    </Suspense>
  );
}
