"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Chip } from "@/components/chip";
import { VideoCard } from "@/components/video-card";
import { DURATION_FILTERS, type DurationFilter } from "@/lib/duration";
import { akisNotice, akisVideos, pageTitle, protoHref, type PageKey, type ProtoData } from "./data";
import { Avatar, Icon, type IconName } from "./parts";

const NAV: { page?: PageKey; icon: IconName; label: string }[] = [
  { icon: "akis", label: "Akış" },
  { page: "kesfet", icon: "kesfet", label: "Keşfet" },
  { page: "kutuphane", icon: "kutuphane", label: "Kütüphane" },
  { page: "gecmis", icon: "gecmis", label: "Geçmiş" },
];

const RAIL: { page?: PageKey; icon: IconName; label: string }[] = [
  ...NAV,
  { page: "hedefler", icon: "hedefler", label: "Hedefler" },
  { page: "kanallar", icon: "kanallar", label: "Kanallar" },
];

const CHANNELS_SHOWN = 7;

export function VariantA(d: ProtoData) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mini, setMini] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function toggleMenu() {
    if (window.matchMedia("(min-width: 1024px)").matches) setMini((m) => !m);
    else setDrawerOpen(true);
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#0b0b0c]">
      <header className="flex h-14 shrink-0 items-center gap-3 px-3 sm:gap-4 sm:px-4">
        <button type="button" onClick={toggleMenu} aria-label="Menü" className="grid size-10 place-items-center rounded-full hover:bg-zinc-800">
          <Icon name="menu" />
        </button>
        <Logo href={protoHref(d)} />
        {d.signedIn ? (
          <>
            <form action="/ara" className="mx-auto hidden w-full max-w-xl sm:flex">
              <input
                type="search"
                name="q"
                placeholder="Ara"
                aria-label="YouTube'da ara"
                className="min-w-0 flex-1 rounded-l-full border border-zinc-700 bg-zinc-950 px-4 py-1.5 text-sm placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />
              <button type="submit" aria-label="Ara" className="rounded-r-full border border-l-0 border-zinc-700 bg-zinc-800 px-4 hover:bg-zinc-700">
                <Icon name="search" className="size-4" />
              </button>
            </form>
            <span className="ml-auto sm:ml-0">
              <Avatar src={d.user?.avatarUrl ?? null} name={d.user?.name ?? "Kullanıcı"} className="size-8" />
            </span>
          </>
        ) : (
          <Link href="/giris" className="ml-auto rounded-full border border-zinc-700 px-4 py-1.5 text-sm text-amber-300 hover:bg-zinc-800">
            Giriş yap
          </Link>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className={`hidden shrink-0 overflow-y-auto md:block md:w-[72px] ${mini ? "" : "lg:w-60"}`}>
          <div className={mini ? "" : "lg:hidden"}>
            <MiniRail d={d} />
          </div>
          {!mini && (
            <div className="hidden px-3 pb-6 lg:block">
              <FullMenu d={d} />
            </div>
          )}
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto px-4 pb-24 sm:px-6">
          <Content d={d} />
        </main>
      </div>

      <div inert={!drawerOpen} className="lg:hidden">
        <div
          onClick={() => setDrawerOpen(false)}
          className={`fixed inset-0 z-50 bg-black/60 transition-opacity motion-reduce:transition-none ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menü"
          className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-zinc-950 transition-transform motion-reduce:transition-none ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-14 shrink-0 items-center gap-3 px-3">
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Menüyü kapat" className="grid size-10 place-items-center rounded-full hover:bg-zinc-800">
              <Icon name="menu" />
            </button>
            <Logo href={protoHref(d)} />
          </div>
          <div className="overflow-y-auto px-3 pb-6">
            <FullMenu d={d} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className="shrink-0 font-semibold tracking-tight text-zinc-100">
      Hyper<span className="text-amber-400">Tube</span>
    </Link>
  );
}

function isAkis(d: ProtoData) {
  return !d.page && !d.channelId && !d.goalId;
}

function MiniRail({ d }: { d: ProtoData }) {
  const items = d.signedIn ? RAIL : RAIL.slice(0, 1);
  return (
    <nav className="grid gap-1 px-1 py-1">
      {items.map((item) => {
        const active = item.page ? d.page === item.page : isAkis(d);
        return (
          <Link
            key={item.label}
            href={protoHref(d, { page: item.page })}
            className={`flex flex-col items-center gap-1 rounded-lg py-3 text-[10px] hover:bg-zinc-800 ${active ? "text-zinc-100" : "text-zinc-400"}`}
          >
            <Icon name={item.icon} className={`size-5 ${active ? "text-amber-400" : ""}`} />
            {item.label}
          </Link>
        );
      })}
      {!d.signedIn && (
        <Link href="/giris" className="flex flex-col items-center gap-1 rounded-lg py-3 text-[10px] text-amber-300 hover:bg-zinc-800">
          <Icon name="plus" />
          Giriş yap
        </Link>
      )}
    </nav>
  );
}

function FullMenu({ d, onNavigate }: { d: ProtoData; onNavigate?: () => void }) {
  const [allChannels, setAllChannels] = useState(false);

  if (!d.signedIn) {
    return (
      <nav className="grid gap-1 py-2 text-sm">
        <Item href={protoHref(d)} icon="akis" active onNavigate={onNavigate}>
          Akış
        </Item>
        <hr className="my-3 border-zinc-800" />
        <p className="px-3 text-zinc-400">Video kaydetmek, not almak ve Hedeflerine göre kendi Akış&apos;ını görmek için giriş yap.</p>
        <Link href="/giris" className="mx-3 mt-3 rounded-full border border-zinc-700 px-4 py-1.5 text-center text-amber-300 hover:bg-zinc-800">
          Giriş yap
        </Link>
      </nav>
    );
  }

  const channels = allChannels ? d.channels : d.channels.slice(0, CHANNELS_SHOWN);

  return (
    <nav className="grid gap-0.5 py-2 text-sm">
      {NAV.map((item) => (
        <Item
          key={item.label}
          href={protoHref(d, { page: item.page })}
          icon={item.icon}
          active={item.page ? d.page === item.page : isAkis(d)}
          onNavigate={onNavigate}
        >
          {item.label}
        </Item>
      ))}

      <hr className="my-3 border-zinc-800" />
      <SectionLink href={protoHref(d, { page: "hedefler" })} active={d.page === "hedefler"} onNavigate={onNavigate}>
        Hedefler
      </SectionLink>
      {d.goals.map((goal) => (
        <Link
          key={goal.id}
          href={protoHref(d, { goalId: goal.id })}
          onClick={onNavigate}
          className={`flex h-10 items-center gap-4 rounded-lg px-3 hover:bg-zinc-800 ${d.goalId === goal.id ? "bg-zinc-800 font-medium text-zinc-100" : "text-zinc-300"}`}
        >
          <span className="grid size-6 shrink-0 place-items-center">
            <span className={`size-2 rounded-full ${d.goalId === goal.id ? "bg-amber-400" : "bg-zinc-600"}`} />
          </span>
          <span className="truncate">{goal.name}</span>
          {d.personal && <span className="ml-auto text-xs text-zinc-500 tabular-nums">{goal.count}</span>}
        </Link>
      ))}
      <AddLink onNavigate={onNavigate}>Hedef ekle</AddLink>

      <hr className="my-3 border-zinc-800" />
      <SectionLink href={protoHref(d, { page: "kanallar" })} active={d.page === "kanallar"} onNavigate={onNavigate}>
        Kanallar
      </SectionLink>
      {channels.map((channel) => (
        <Link
          key={channel.id}
          href={protoHref(d, { channelId: channel.id })}
          onClick={onNavigate}
          className={`flex h-10 items-center gap-4 rounded-lg px-3 hover:bg-zinc-800 ${d.channelId === channel.id ? "bg-zinc-800 font-medium text-zinc-100" : "text-zinc-300"}`}
        >
          <Avatar src={channel.thumbnailUrl} name={channel.title} />
          <span className="truncate">{channel.title}</span>
        </Link>
      ))}
      {d.channels.length > CHANNELS_SHOWN && (
        <button type="button" onClick={() => setAllChannels(!allChannels)} className="flex h-10 items-center gap-4 rounded-lg px-3 text-left text-zinc-300 hover:bg-zinc-800">
          <Icon name={allChannels ? "left" : "right"} className="size-6 rotate-90 p-0.5" />
          {allChannels ? "Daha az göster" : `${d.channels.length - CHANNELS_SHOWN} kanal daha`}
        </button>
      )}
      <AddLink onNavigate={onNavigate}>Kanal ekle</AddLink>

      <hr className="my-3 border-zinc-800" />
      <Item href="/ayarlar" icon="ayarlar" active={false} onNavigate={onNavigate}>
        Ayarlar
      </Item>
    </nav>
  );
}

function Item({ href, icon, active, onNavigate, children }: { href: string; icon: IconName; active: boolean; onNavigate?: () => void; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`flex h-10 items-center gap-4 rounded-lg px-3 hover:bg-zinc-800 ${active ? "bg-zinc-800 font-medium text-zinc-100" : "text-zinc-300"}`}
    >
      <Icon name={icon} className={`size-6 p-0.5 ${active ? "text-amber-400" : ""}`} />
      {children}
    </Link>
  );
}

function SectionLink({ href, active, onNavigate, children }: { href: string; active: boolean; onNavigate?: () => void; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`flex h-10 items-center gap-1 rounded-lg px-3 text-base font-medium hover:bg-zinc-800 ${active ? "bg-zinc-800" : ""}`}
    >
      {children}
      <Icon name="right" className="size-4 text-zinc-500" />
    </Link>
  );
}

function AddLink({ onNavigate, children }: { onNavigate?: () => void; children: React.ReactNode }) {
  return (
    <Link href="/ayarlar" onClick={onNavigate} className="flex h-10 items-center gap-4 rounded-lg px-3 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200">
      <Icon name="plus" className="size-6 p-0.5" />
      {children}
    </Link>
  );
}

function Content({ d }: { d: ProtoData }) {
  const title = pageTitle(d);
  if (title) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <Icon name={d.page ?? "kanallar"} className="mx-auto size-10 text-zinc-600" />
        <h1 className="mt-4 text-xl font-semibold">{title.label}</h1>
        <p className="mt-2 text-zinc-400">{title.description}</p>
        <p className="mt-6 text-xs text-zinc-500">Bu sayfa henüz yok; prototip yalnızca menüdeki yerini gösteriyor.</p>
      </div>
    );
  }

  const videos = akisVideos(d).slice(0, 24);
  const notice = akisNotice(d, videos.length);
  const goal = d.goals.find((g) => g.id === d.goalId);

  return (
    <>
      {d.personal ? (
        <div className="sticky top-0 z-10 -mx-4 flex items-center gap-2 overflow-x-auto bg-[#0b0b0c]/95 px-4 py-3 text-sm whitespace-nowrap backdrop-blur sm:-mx-6 sm:px-6">
          {(Object.keys(DURATION_FILTERS) as DurationFilter[]).map((key) => (
            <Chip key={key} href={protoHref(d, { filter: key, goalId: d.goalId ?? undefined })} active={key === d.filter}>
              {DURATION_FILTERS[key].label}
            </Chip>
          ))}
          {goal && (
            <>
              <span className="mx-2 h-5 w-px shrink-0 bg-zinc-800" />
              <Link href={protoHref(d)} className="rounded-full bg-zinc-800 px-3 py-1 text-zinc-100 hover:bg-zinc-700" aria-label={`${goal.name} süzgecini kaldır`}>
                {goal.name} ✕
              </Link>
            </>
          )}
          {d.feedDate && <span className="ml-auto pl-4 text-xs text-zinc-500">Akış: {d.feedDate}</span>}
        </div>
      ) : (
        <p className="py-4 text-sm text-zinc-400">
          Demo vitrini — HyperTube fikrini görmek için seçilmiş videolar.
          {d.signedIn && (
            <>
              {" "}
              Kendi Akış&apos;ın için{" "}
              <Link href="/ayarlar" className="text-amber-400 underline">
                Gemini anahtarını ekle
              </Link>
              .
            </>
          )}
        </p>
      )}

      {notice ? (
        <p className="mx-auto max-w-xl py-24 text-center text-zinc-400">{notice}</p>
      ) : (
        <ul className="grid gap-x-5 gap-y-8 pt-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              id={video.id}
              title={video.title}
              channelTitle={video.channelTitle}
              durationSeconds={video.durationSeconds}
              thumbnailUrl={video.thumbnailUrl}
              goalName={d.personal ? video.goalName : undefined}
              text={video.reason}
              badge={!d.personal ? "Demo" : video.discovered ? "Keşif" : undefined}
            />
          ))}
        </ul>
      )}
    </>
  );
}
