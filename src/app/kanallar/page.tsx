import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { Loading } from "@/components/loading";
import { SubmitButton } from "@/components/submit-button";
import { VideoGrid } from "@/components/video-grid";
import { Flash } from "@/app/ayarlar/flash";
import { channelHref } from "@/lib/menu";
import { getRequestContext } from "@/lib/request-context";
import { listChannelsWithVideoCounts } from "@/lib/tenancy";
import { listVideos } from "@/lib/video-views";
import { searchChannels } from "@/lib/youtube";
import { addChannel, addChannelById, deleteChannel } from "./actions";

const input = "w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-amber-400";

function formatSyncedAt(iso: string | null): string {
  if (!iso) return "Henüz eşitlenmedi";
  return new Date(iso).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
}

async function KanallarPageContent(props: PageProps<"/kanallar">) {
  const params = await props.searchParams;
  const scope = await getRequestContext();
  if (!scope) redirect("/giris");

  const q = typeof params.q === "string" ? params.q.trim() : "";
  const [channels, videos, searchResults] = await Promise.all([
    listChannelsWithVideoCounts(scope),
    listVideos(scope, { name: "kanallar" }),
    q && scope.youtubeSearch ? searchChannels(q, scope.youtubeSearch) : Promise.resolve([]),
  ]);
  const owned = new Set(channels.map((c) => c.id));

  return (
    <main className="mx-auto grid max-w-7xl gap-10 px-6 py-8">
      <Flash ok={params.ok} hata={params.hata} />

      <section id="kanal" className="grid scroll-mt-20 gap-4">
        <div>
          <h1 className="text-xl font-semibold">Kanallar</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Kaynak kanallarının videoları aday havuzuna alınır. Link veya @handle ile ekle
            {scope.youtubeSearch ? "; YouTube anahtarın varsa adıyla da arayabilirsin" : ""}.
          </p>
        </div>

        <ul className="grid gap-2 sm:grid-cols-2">
          {channels.map((channel) => (
            <li key={channel.id} className="flex items-center justify-between gap-3 rounded-md border border-zinc-800 px-4 py-3">
              <Link href={channelHref(channel.id)} className="flex min-w-0 items-center gap-3 hover:text-amber-300">
                <Avatar src={channel.thumbnail_url} name={channel.title} className="size-10" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{channel.title}</p>
                  <p className="truncate text-xs text-zinc-500">
                    {channel.handle ?? channel.id} · {channel.videoCount} video · {formatSyncedAt(channel.last_synced_at)}
                  </p>
                </div>
              </Link>
              <form action={deleteChannel}>
                <input type="hidden" name="id" value={channel.id} />
                <SubmitButton variant="ghost">Sil</SubmitButton>
              </form>
            </li>
          ))}
        </ul>

        <form action={addChannel} className="flex flex-col gap-2 sm:flex-row">
          <input name="channel" placeholder="Kanal linki veya @handle" required className={input} />
          <SubmitButton pendingLabel="Aranıyor…">Ekle</SubmitButton>
        </form>

        {scope.youtubeSearch && (
          <div className="grid gap-3 rounded-md border border-dashed border-zinc-700 p-4">
            <form method="get" className="flex flex-col gap-2 sm:flex-row">
              <input name="q" defaultValue={q} placeholder="Kanal adıyla ara" className={input} />
              <button type="submit" className="rounded-md bg-amber-400 px-3 py-1.5 text-sm font-medium text-zinc-950 hover:bg-amber-300">
                Ara
              </button>
            </form>
            {q && !searchResults.length && <p className="text-sm text-zinc-500">&quot;{q}&quot; için kanal bulunamadı.</p>}
            {!!searchResults.length && (
              <ul className="grid gap-2">
                {searchResults.map((result) => (
                  <li key={result.id} className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar src={result.thumbnailUrl} name={result.title} className="size-8" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{result.title}</p>
                        <p className="truncate text-xs text-zinc-500">{result.handle ?? result.id}</p>
                      </div>
                    </div>
                    {owned.has(result.id) ? (
                      <span className="text-sm text-emerald-400">✓ Kanallarında</span>
                    ) : (
                      <form action={addChannelById}>
                        <input type="hidden" name="channelId" value={result.id} />
                        <SubmitButton pendingLabel="Ekleniyor…">Ekle</SubmitButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="grid gap-4">
        <div>
          <h2 className="text-lg font-semibold">Kanallarındaki videolar</h2>
          <p className="text-sm text-zinc-400">En yeniden eskiye; Ön eleme puanı rozet, listeyi elemez.</p>
        </div>
        {!channels.length ? (
          <p className="text-sm text-zinc-500">Henüz kaynak kanal yok. Yukarıdan ekle.</p>
        ) : !videos.length ? (
          <p className="text-sm text-zinc-500">Bu kanallar için henüz video yok. Akış&apos;ı yenileyince adaylar gelir.</p>
        ) : (
          <VideoGrid videos={videos} scoreAsBadge />
        )}
      </section>
    </main>
  );
}

export default function KanallarPage(props: PageProps<"/kanallar">) {
  return (
    <Suspense fallback={<Loading />}>
      <KanallarPageContent {...props} />
    </Suspense>
  );
}
