"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DURATION_FILTERS, type DurationFilter } from "@/lib/duration";
import { akisNotice, akisVideos, formatFeedDate, pageTitle, protoHref, type PageKey, type ProtoData } from "./data";

const PRIMARY: { page?: PageKey; label: string }[] = [
  { label: "Akış" },
  { page: "kesfet", label: "Keşfet" },
  { page: "kutuphane", label: "Kütüphane" },
  { page: "gecmis", label: "Geçmiş" },
];

const CHANNELS_SHOWN = 8;

function readableDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours ? `${hours} sa ${minutes} dk` : `${minutes} dk`;
}

export function VariantC(d: ProtoData) {
  const [menuHidden, setMenuHidden] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);

  useEffect(() => {
    if (!overlayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOverlayOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlayOpen]);

  return (
    <div className="fixed inset-0 z-40 flex bg-[#0b0b0c] text-stone-200">
      {!menuHidden && (
        <aside className="hidden w-56 shrink-0 overflow-y-auto px-7 py-7 lg:block">
          <Menu d={d} />
          <button type="button" onClick={() => setMenuHidden(true)} className="mt-10 text-xs text-stone-500 hover:text-stone-300">
            Menüyü gizle
          </button>
        </aside>
      )}

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 flex h-12 items-center bg-[#0b0b0c]/95 px-5 backdrop-blur lg:hidden">
          <Link href={protoHref(d)} className="font-serif text-lg text-stone-100">
            HyperTube
          </Link>
          <button type="button" onClick={() => setOverlayOpen(true)} className="ml-auto text-sm text-stone-400 hover:text-stone-100">
            Menü
          </button>
        </div>
        {menuHidden && (
          <button
            type="button"
            onClick={() => setMenuHidden(false)}
            className="fixed top-6 left-7 z-10 hidden text-sm text-stone-500 hover:text-stone-200 lg:block"
          >
            Menü
          </button>
        )}
        <div className="mx-auto max-w-2xl px-5 pt-6 pb-28 sm:pt-14">
          <Content d={d} />
        </div>
      </main>

      <div
        inert={!overlayOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Menü"
        className={`fixed inset-0 z-50 overflow-y-auto bg-[#0b0b0c] px-6 py-4 transition-opacity motion-reduce:transition-none lg:hidden ${overlayOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div className="flex h-8 items-center">
          <button type="button" onClick={() => setOverlayOpen(false)} className="ml-auto text-sm text-stone-400 hover:text-stone-100">
            Kapat
          </button>
        </div>
        <Menu d={d} large onNavigate={() => setOverlayOpen(false)} />
      </div>
    </div>
  );
}

function Menu({ d, large = false, onNavigate }: { d: ProtoData; large?: boolean; onNavigate?: () => void }) {
  const [allChannels, setAllChannels] = useState(false);
  const isAkis = !d.page && !d.channelId && !d.goalId;
  const primary = d.signedIn ? PRIMARY : PRIMARY.slice(0, 1);
  const primaryText = large ? "font-serif text-3xl leading-[1.4]" : "text-[15px] leading-8";
  const groupText = large ? "text-lg leading-9" : "text-sm leading-7";
  const link = (active: boolean) => (active ? "text-stone-50" : "text-stone-500 hover:text-stone-200");
  const channels = allChannels ? d.channels : d.channels.slice(0, CHANNELS_SHOWN);

  return (
    <nav>
      {!large && (
        <Link href={protoHref(d)} className="font-serif text-lg text-stone-100">
          HyperTube
        </Link>
      )}
      <ul className={`${large ? "mt-6" : "mt-8"} ${primaryText}`}>
        {primary.map((item) => (
          <li key={item.label}>
            <Link href={protoHref(d, { page: item.page })} onClick={onNavigate} className={link(item.page ? d.page === item.page : isAkis)}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      {!d.signedIn ? (
        <div className={`mt-8 ${groupText}`}>
          <p className="leading-snug text-stone-500">Kaydetmek, not almak ve kendi Akış&apos;ın için</p>
          <Link href="/giris" className="text-amber-300 underline decoration-amber-300/40 underline-offset-4 hover:decoration-amber-300">
            Giriş yap
          </Link>
        </div>
      ) : (
        <>
          <Link
            href={protoHref(d, { page: "hedefler" })}
            onClick={onNavigate}
            className={`mt-8 block text-xs ${d.page === "hedefler" ? "text-stone-200" : "text-stone-600 hover:text-stone-300"}`}
          >
            Hedefler
          </Link>
          <ul className={`mt-1 ${groupText}`}>
            {d.goals.map((goal) => (
              <li key={goal.id}>
                <Link href={protoHref(d, { goalId: goal.id })} onClick={onNavigate} className={`flex gap-3 ${link(d.goalId === goal.id)}`}>
                  <span className="truncate">{goal.name}</span>
                  {d.personal && <span className="ml-auto text-stone-600 tabular-nums">{goal.count}</span>}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/ayarlar" onClick={onNavigate} className="text-stone-600 hover:text-stone-300">
                + Hedef ekle
              </Link>
            </li>
          </ul>

          <Link
            href={protoHref(d, { page: "kanallar" })}
            onClick={onNavigate}
            className={`mt-8 block text-xs ${d.page === "kanallar" ? "text-stone-200" : "text-stone-600 hover:text-stone-300"}`}
          >
            Kanallar
          </Link>
          <ul className={`mt-1 ${groupText}`}>
            {channels.map((channel) => (
              <li key={channel.id}>
                <Link href={protoHref(d, { channelId: channel.id })} onClick={onNavigate} className={`block truncate ${link(d.channelId === channel.id)}`}>
                  {channel.title}
                </Link>
              </li>
            ))}
            {d.channels.length > CHANNELS_SHOWN && (
              <li>
                <button type="button" onClick={() => setAllChannels(!allChannels)} className="text-stone-600 hover:text-stone-300">
                  {allChannels ? "Daha az" : `Tümü (${d.channels.length})`}
                </button>
              </li>
            )}
            <li>
              <Link href="/ayarlar" onClick={onNavigate} className="text-stone-600 hover:text-stone-300">
                + Kanal ekle
              </Link>
            </li>
          </ul>

          <Link href="/ayarlar" onClick={onNavigate} className={`mt-8 block ${groupText} text-stone-500 hover:text-stone-200`}>
            Ayarlar
          </Link>
        </>
      )}
    </nav>
  );
}

function Content({ d }: { d: ProtoData }) {
  const title = pageTitle(d);
  if (title) {
    return (
      <>
        <h1 className="font-serif text-4xl text-stone-50">{title.label}</h1>
        <p className="mt-4 text-lg leading-8 text-stone-400">{title.description}</p>
        <p className="mt-10 text-sm text-stone-600">Bu sayfa henüz yok; prototip yalnızca menüdeki yerini gösteriyor.</p>
      </>
    );
  }

  const goal = d.goals.find((g) => g.id === d.goalId);
  const videos = akisVideos(d).slice(0, 30);
  const notice = akisNotice(d, videos.length);

  return (
    <>
      <p className="text-sm text-stone-500">
        {!d.personal ? "Demo vitrini" : d.feedDate ? formatFeedDate(d.feedDate) : "Akış"}
        {goal && (
          <>
            {", "}
            <Link href={protoHref(d)} className="underline decoration-stone-700 underline-offset-4 hover:text-stone-300">
              tüm Hedefler
            </Link>
          </>
        )}
      </p>
      <h1 className="mt-1 font-serif text-4xl leading-tight text-stone-50 sm:text-5xl">{goal ? goal.name : d.personal ? "Akış" : "HyperTube fikri"}</h1>
      {goal?.description && <p className="mt-3 text-lg leading-8 text-stone-400">{goal.description}</p>}
      {!d.personal && (
        <p className="mt-3 text-lg leading-8 text-stone-400">
          Kendini geliştirmek için seçilmiş videolar.
          {d.signedIn && (
            <>
              {" "}
              Kendi Akış&apos;ın için{" "}
              <Link href="/ayarlar" className="text-amber-300 underline decoration-amber-300/40 underline-offset-4">
                Gemini anahtarını ekle
              </Link>
              .
            </>
          )}
        </p>
      )}
      {d.personal && (
        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {(Object.keys(DURATION_FILTERS) as DurationFilter[]).map((key) => (
            <Link
              key={key}
              href={protoHref(d, { filter: key, goalId: d.goalId ?? undefined })}
              className={key === d.filter ? "text-stone-100 underline decoration-amber-400 decoration-2 underline-offset-8" : "text-stone-500 hover:text-stone-200"}
            >
              {DURATION_FILTERS[key].label}
            </Link>
          ))}
        </div>
      )}

      {notice ? (
        <p className="mt-16 text-lg text-stone-400">{notice}</p>
      ) : (
        <ol className="mt-10 divide-y divide-stone-800/80 border-t border-stone-800/80">
          {videos.map((video) => (
            <li key={video.id} className="py-7">
              <Link href={`/video/${video.id}`} className="group grid grid-cols-[7rem_1fr] gap-5 sm:grid-cols-[9rem_1fr]">
                <div className="aspect-video overflow-hidden rounded bg-stone-900">
                  {video.thumbnailUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- YouTube images must be shown unmodified
                    <img src={video.thumbnailUrl} alt="" className="size-full object-cover opacity-80 transition group-hover:opacity-100" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif text-xl leading-snug text-stone-50 group-hover:text-amber-200">{video.title}</h2>
                  <p className="mt-1.5 text-sm text-stone-500">
                    {video.channelTitle}, {readableDuration(video.durationSeconds)}
                    {d.personal && video.goalName && !goal && <>, {video.goalName}</>}
                    {video.discovered && <span className="text-amber-300/80">, Keşif</span>}
                  </p>
                </div>
              </Link>
              {video.reason && <p className="mt-3 text-[15px] leading-7 text-stone-300 sm:pl-[calc(9rem+1.25rem)]">{video.reason}</p>}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
