import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { SubmitButton } from "@/components/submit-button";
import { redirect } from "next/navigation";
import { getUserKeys } from "@/lib/credentials";
import { getRequestContext } from "@/lib/request-context";
import { listDemoVitrine } from "@/lib/vitrine";
import { refreshFeed, removeGeminiConnection, saveGeminiConnection, saveYoutubeConnection, updateDemoVitrine } from "./actions";
import { Flash } from "./flash";

export const maxDuration = 300;

const input = "w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-amber-400";

async function SettingsPageContent(props: PageProps<"/ayarlar">) {
  const { ok, hata } = await props.searchParams;
  const scope = await getRequestContext();
  if (!scope) redirect("/giris");
  const [geminiOk, vitrine] = await Promise.all([
    getUserKeys(scope.userId).then((own) => own.gemini !== null),
    scope.isOwner ? listDemoVitrine() : Promise.resolve([]),
  ]);

  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-6 py-8">
      <Flash ok={ok} hata={hata} />

      <section className="grid gap-4 rounded-md border border-zinc-800 p-4">
        <div>
          <h2 className="text-lg font-semibold">API bağlantıları</h2>
          <p className="text-sm text-zinc-400">
            Gemini kendi Akış&apos;ın ve Video sohbeti için zorunlu. YouTube isteğe bağlı (arama/keşif); yoksa sunucu varsayılanı kullanılır.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Gemini:{" "}
            <a href="https://aistudio.google.com/apikey" className="text-amber-400 underline" target="_blank" rel="noreferrer">
              Google AI Studio
            </a>
            {" · "}
            YouTube:{" "}
            <a href="https://console.cloud.google.com/apis/credentials" className="text-amber-400 underline" target="_blank" rel="noreferrer">
              Google Cloud Console
            </a>
          </p>
          {geminiOk && <p className="mt-2 text-sm text-emerald-400">Gemini bağlı.</p>}
        </div>
        <form action={saveGeminiConnection} className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <input name="gemini" type="password" placeholder="Gemini API anahtarı" className={input} autoComplete="off" />
          <SubmitButton pendingLabel="Doğrulanıyor…">Kaydet</SubmitButton>
        </form>
        <form action={saveYoutubeConnection} className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <input name="youtube" type="password" placeholder="YouTube Data API anahtarı (isteğe bağlı)" className={input} autoComplete="off" />
          <SubmitButton pendingLabel="Doğrulanıyor…">Kaydet</SubmitButton>
        </form>
        {geminiOk && (
          <form action={removeGeminiConnection}>
            <SubmitButton variant="ghost">Gemini bağlantısını kaldır</SubmitButton>
          </form>
        )}
      </section>

      <section className="grid gap-3 rounded-md border border-zinc-800 p-4">
        <div>
          <h2 className="text-lg font-semibold">Akışı şimdi yenile</h2>
          <p className="text-sm text-zinc-400">
            Normalde her sabah otomatik yenilenir. Yeni hedef ya da kanal eklediysen hemen görmek için kullan; birkaç dakika sürebilir.
          </p>
        </div>
        <form action={refreshFeed}>
          <SubmitButton pendingLabel="Yenileniyor… (birkaç dakika sürebilir)">Yenile</SubmitButton>
        </form>
      </section>

      {scope.isOwner && (
        <section className="grid gap-3 rounded-md border border-amber-900/40 p-4">
          <h2 className="text-lg font-semibold">Demo vitrini</h2>
          <p className="text-sm text-zinc-400">
            Ana sayfada gösterilecek en fazla 20 YouTube video linki, her satıra bir tane. Liste kaydedildiğinde vitrinin yerini alır.
          </p>
          <form action={updateDemoVitrine} className="grid gap-2">
            <textarea
              name="videos"
              rows={8}
              placeholder="https://www.youtube.com/watch?v=..."
              defaultValue={vitrine.map((item) => `https://www.youtube.com/watch?v=${item.video.id}`).join("\n")}
              className={`${input} font-mono`}
            />
            <SubmitButton pendingLabel="Kaydediliyor…">Vitrini güncelle</SubmitButton>
          </form>
        </section>
      )}

      <form action="/auth/signout" method="post">
        <button type="submit" className="rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-zinc-500">
          Çıkış
        </button>
      </form>
    </main>
  );
}

export default function SettingsPage(props: PageProps<"/ayarlar">) {
  return (
    <Suspense fallback={<Loading />}>
      <SettingsPageContent {...props} />
    </Suspense>
  );
}
