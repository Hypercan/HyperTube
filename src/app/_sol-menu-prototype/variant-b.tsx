"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DURATION_FILTERS, formatDuration, type DurationFilter } from "@/lib/duration";
import { akisNotice, akisVideos, formatFeedDate, pageTitle, protoHref, type PageKey, type ProtoData, type ProtoVideo } from "./data";
import { Avatar, Icon, type IconName } from "./parts";

const HUES = ["bg-amber-400", "bg-sky-400", "bg-emerald-400", "bg-rose-400", "bg-violet-400", "bg-lime-300"];

const SECONDARY: { page: PageKey; icon: IconName; label: string }[] = [
  { page: "kesfet", icon: "kesfet", label: "Keşfet" },
  { page: "kutuphane", icon: "kutuphane", label: "Kütüphane" },
  { page: "gecmis", icon: "gecmis", label: "Geçmiş" },
  { page: "kanallar", icon: "kanallar", label: "Kanallar" },
];

function hue(d: ProtoData, goalId: string | null) {
  const i = d.goals.findIndex((g) => g.id === goalId);
  return i < 0 ? "bg-zinc-600" : HUES[i % HUES.length];
}

function isAkis(d: ProtoData) {
  return !d.page && !d.channelId && !d.goalId;
}

export function VariantB(d: ProtoData) {
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  return (
    <div className="fixed inset-0 z-40 flex bg-[#0b0b0c]">
      <aside className="hidden w-80 shrink-0 flex-col border-r border-zinc-800/80 bg-zinc-950 lg:flex">
        <div className="px-6 pt-5 pb-4">
          <Logo href={protoHref(d)} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          <GoalList d={d} />
        </div>
        {d.signedIn && (
          <div className="border-t border-zinc-800/80 p-3">
            <SecondaryNav d={d} />
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-zinc-800/80 bg-zinc-950 lg:hidden">
          <div className="flex h-12 items-center px-4">
            <Logo href={protoHref(d)} />
            {d.signedIn ? (
              <button type="button" onClick={() => setSheetOpen(true)} className="ml-auto rounded-full px-3 py-1 text-sm text-zinc-300 hover:bg-zinc-800">
                Menü
              </button>
            ) : (
              <Link href="/giris" className="ml-auto rounded-full bg-amber-400 px-3 py-1 text-sm font-medium text-zinc-950">
                Giriş yap
              </Link>
            )}
          </div>
          {d.signedIn && (
            <nav className="flex gap-2 overflow-x-auto px-4 pb-3 text-sm whitespace-nowrap">
              <Pill href={protoHref(d)} active={isAkis(d)}>
                Tüm Hedefler
              </Pill>
              {d.goals.map((goal) => (
                <Pill key={goal.id} href={protoHref(d, { goalId: goal.id })} active={d.goalId === goal.id}>
                  <span className={`size-2 rounded-full ${hue(d, goal.id)}`} />
                  {goal.name}
                </Pill>
              ))}
              <Pill href="/ayarlar" active={false}>
                <Icon name="plus" className="size-3.5" />
                Hedef
              </Pill>
            </nav>
          )}
        </div>
        <main className="min-h-0 flex-1 overflow-y-auto pb-24">
          <Content d={d} />
        </main>
      </div>

      {d.signedIn && (
        <div inert={!sheetOpen} className="lg:hidden">
          <div
            onClick={() => setSheetOpen(false)}
            className={`fixed inset-0 z-50 bg-black/60 transition-opacity motion-reduce:transition-none ${sheetOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menü"
            className={`fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-zinc-900 px-4 pt-3 pb-8 transition-transform motion-reduce:transition-none ${sheetOpen ? "translate-y-0" : "translate-y-full"}`}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-zinc-700" />
            <SecondaryNav d={d} onNavigate={() => setSheetOpen(false)} />
            <Link
              href={protoHref(d, { page: "hedefler" })}
              onClick={() => setSheetOpen(false)}
              className="mt-2 flex h-11 items-center gap-3 rounded-lg px-3 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              <Icon name="hedefler" />
              Hedefleri düzenle
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function Logo({ href }: { href: string }) {
  return (
    <Link href={href} className="font-semibold tracking-tight text-zinc-100">
      Hyper<span className="text-amber-400">Tube</span>
    </Link>
  );
}

function Pill({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 ${active ? "border-zinc-100 bg-zinc-100 text-zinc-950" : "border-zinc-700 text-zinc-300"}`}
    >
      {children}
    </Link>
  );
}

function GoalList({ d }: { d: ProtoData }) {
  if (!d.signedIn) {
    return (
      <nav className="grid gap-1">
        <GoalRow href={protoHref(d)} active title="Akış" hueClass="bg-zinc-100" description="Demo vitrini" />
        <div className="mt-4 rounded-xl border border-zinc-800 p-4 text-sm">
          <p className="text-zinc-300">Hedeflerini yaz, Akış onlara göre kurulsun.</p>
          <p className="mt-1 text-zinc-500">Giriş yaptığında Hedeflerin burada durur; birine tıklayınca Akış yalnızca onu gösterir.</p>
          <Link href="/giris" className="mt-4 block rounded-full bg-amber-400 px-4 py-1.5 text-center font-medium text-zinc-950">
            Giriş yap
          </Link>
        </div>
      </nav>
    );
  }

  const total = d.goals.reduce((sum, g) => sum + g.count, 0);
  return (
    <nav className="grid gap-1">
      <GoalRow
        href={protoHref(d)}
        active={isAkis(d)}
        title="Akış"
        description="Tüm Hedeflerin, karışık"
        hueClass="bg-zinc-100"
        count={d.personal ? total : undefined}
      />
      <div className="mt-4 mb-1 flex items-baseline px-3">
        <h2 className="text-sm text-zinc-500">Hedeflerin</h2>
        <Link href={protoHref(d, { page: "hedefler" })} className={`ml-auto text-xs hover:text-zinc-100 ${d.page === "hedefler" ? "text-zinc-100" : "text-zinc-500"}`}>
          Düzenle
        </Link>
      </div>
      {d.goals.map((goal) => (
        <GoalRow
          key={goal.id}
          href={protoHref(d, { goalId: goal.id })}
          active={d.goalId === goal.id}
          title={goal.name}
          description={goal.description}
          hueClass={hue(d, goal.id)}
          count={d.personal ? goal.count : undefined}
        />
      ))}
      <Link
        href="/ayarlar"
        className="mt-1 flex items-center gap-2 rounded-xl border border-dashed border-zinc-700 px-3 py-2.5 text-sm text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
      >
        <Icon name="plus" className="size-4" />
        Hedef ekle
      </Link>
    </nav>
  );
}

function GoalRow(props: { href: string; active: boolean; title: string; description: string; hueClass: string; count?: number }) {
  return (
    <Link href={props.href} className={`flex gap-3 rounded-xl px-3 py-2.5 hover:bg-zinc-900 ${props.active ? "bg-zinc-900 ring-1 ring-zinc-800" : ""}`}>
      <span className={`w-1 shrink-0 rounded-full ${props.hueClass} ${props.active ? "" : "opacity-60"}`} />
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] ${props.active ? "font-semibold text-zinc-50" : "font-medium text-zinc-200"}`}>{props.title}</span>
        {props.description && <span className="mt-0.5 line-clamp-2 text-xs text-zinc-500">{props.description}</span>}
      </span>
      {props.count !== undefined && <span className="self-center text-lg font-semibold text-zinc-400 tabular-nums">{props.count}</span>}
    </Link>
  );
}

function SecondaryNav({ d, onNavigate }: { d: ProtoData; onNavigate?: () => void }) {
  return (
    <div className="grid gap-3">
      <nav className="grid grid-cols-2 gap-1">
        {SECONDARY.map((item) => (
          <Link
            key={item.page}
            href={protoHref(d, { page: item.page })}
            onClick={onNavigate}
            className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm hover:bg-zinc-800 ${d.page === item.page ? "bg-zinc-800 text-zinc-100" : "text-zinc-400"}`}
          >
            <Icon name={item.icon} className="size-4" />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2 px-3">
        <div className="flex -space-x-2">
          {d.channels.slice(0, 6).map((channel) => (
            <Link key={channel.id} href={protoHref(d, { channelId: channel.id })} onClick={onNavigate} title={channel.title} className="rounded-full ring-2 ring-zinc-950">
              <Avatar src={channel.thumbnailUrl} name={channel.title} className="size-7" />
            </Link>
          ))}
        </div>
        {d.channels.length > 6 && <span className="text-xs text-zinc-500">+{d.channels.length - 6}</span>}
        <Link href="/ayarlar" onClick={onNavigate} className="ml-auto flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100">
          <Icon name="plus" className="size-3.5" />
          Kanal ekle
        </Link>
      </div>
      <div className="flex items-center gap-3 border-t border-zinc-800/80 px-3 pt-3">
        <Avatar src={d.user?.avatarUrl ?? null} name={d.user?.name ?? "Kullanıcı"} className="size-7" />
        <span className="min-w-0 flex-1 truncate text-sm text-zinc-300">{d.user?.name}</span>
        <Link href="/ayarlar" onClick={onNavigate} aria-label="Ayarlar" className="grid size-8 place-items-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
          <Icon name="ayarlar" className="size-4" />
        </Link>
      </div>
    </div>
  );
}

function DurationSwitch({ d }: { d: ProtoData }) {
  return (
    <div className="inline-flex shrink-0 rounded-lg bg-zinc-900 p-0.5 text-xs">
      {(Object.keys(DURATION_FILTERS) as DurationFilter[]).map((key) => (
        <Link
          key={key}
          href={protoHref(d, { filter: key, goalId: d.goalId ?? undefined })}
          className={`rounded-md px-2.5 py-1 ${key === d.filter ? "bg-zinc-700 text-zinc-50" : "text-zinc-400 hover:text-zinc-100"}`}
        >
          {DURATION_FILTERS[key].label}
        </Link>
      ))}
    </div>
  );
}

function Content({ d }: { d: ProtoData }) {
  const title = pageTitle(d);
  if (title) {
    return (
      <div className="max-w-2xl px-6 py-10 lg:px-10">
        <h1 className="text-3xl font-semibold tracking-tight">{title.label}</h1>
        <p className="mt-3 text-zinc-400">{title.description}</p>
        <div className="mt-8 rounded-xl border border-dashed border-zinc-800 px-6 py-16 text-center text-sm text-zinc-500">
          Bu sayfa henüz yok; prototip yalnızca menüdeki yerini gösteriyor.
        </div>
      </div>
    );
  }

  if (!d.personal) {
    const notice = akisNotice(d, d.videos.length);
    return (
      <div className="px-6 py-8 lg:px-10">
        <h1 className="text-3xl font-semibold tracking-tight">Demo vitrini</h1>
        <p className="mt-2 max-w-2xl text-zinc-400">
          HyperTube fikrini görmek için seçilmiş videolar.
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
        {notice ? <p className="py-16 text-zinc-400">{notice}</p> : <RowList videos={d.videos} />}
      </div>
    );
  }

  const goal = d.goals.find((g) => g.id === d.goalId);
  const videos = akisVideos(d);
  const notice = akisNotice(d, videos.length);

  if (goal) {
    return (
      <div className="px-6 py-8 lg:px-10">
        <div className="flex gap-4">
          <span className={`w-1.5 shrink-0 rounded-full ${hue(d, goal.id)}`} />
          <div className="min-w-0">
            <h1 className="text-3xl font-semibold tracking-tight">{goal.name}</h1>
            {goal.description && <p className="mt-2 max-w-2xl text-zinc-400">{goal.description}</p>}
            <p className="mt-3 text-sm text-zinc-500">{videos.length} video, Ön eleme puanına göre</p>
          </div>
        </div>
        <div className="mt-6">
          <DurationSwitch d={d} />
        </div>
        {notice ? <p className="py-16 text-zinc-400">{notice}</p> : <RowList videos={videos} withReason />}
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="flex flex-wrap items-end gap-4 px-6 lg:px-10">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Akış</h1>
          {d.feedDate && <p className="mt-1 text-sm text-zinc-500">{formatFeedDate(d.feedDate)} için hazırlandı</p>}
        </div>
        <div className="ml-auto">
          <DurationSwitch d={d} />
        </div>
      </div>
      {notice ? (
        <p className="px-6 py-16 text-zinc-400 lg:px-10">{notice}</p>
      ) : (
        d.goals.map((g) => {
          const shelf = videos.filter((v) => v.goalId === g.id);
          return (
            <section key={g.id} className="mt-10">
              <div className="flex items-center gap-3 px-6 lg:px-10">
                <span className={`size-2.5 shrink-0 rounded-full ${hue(d, g.id)}`} />
                <h2 className="truncate text-lg font-semibold">
                  <Link href={protoHref(d, { goalId: g.id })} className="hover:text-amber-300">
                    {g.name}
                  </Link>
                </h2>
                <span className="shrink-0 text-sm text-zinc-500">{shelf.length} video</span>
                {shelf.length > 0 && (
                  <Link href={protoHref(d, { goalId: g.id })} className="ml-auto shrink-0 text-sm text-zinc-400 hover:text-zinc-100">
                    Tümünü gör
                  </Link>
                )}
              </div>
              {shelf.length ? (
                <ul className="mt-3 flex snap-x gap-4 overflow-x-auto px-6 pb-2 lg:px-10">
                  {shelf.slice(0, 10).map((video) => (
                    <li key={video.id} className="w-64 shrink-0 snap-start sm:w-72">
                      <ShelfCard video={video} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 px-6 text-sm text-zinc-500 lg:px-10">Bugünün Akış&apos;ında bu Hedef için video yok.</p>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}

function Thumb({ video }: { video: ProtoVideo }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900">
      {video.thumbnailUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- YouTube images must be shown unmodified
        <img src={video.thumbnailUrl} alt="" className="size-full object-cover transition group-hover:opacity-90" />
      )}
      {video.discovered && <span className="absolute top-1.5 left-1.5 rounded bg-amber-400 px-1.5 py-0.5 text-[11px] font-medium text-zinc-950">Keşif</span>}
      <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-xs">{formatDuration(video.durationSeconds)}</span>
    </div>
  );
}

function ShelfCard({ video }: { video: ProtoVideo }) {
  return (
    <Link href={`/video/${video.id}`} className="group block">
      <Thumb video={video} />
      <h3 className="mt-2.5 line-clamp-2 text-sm font-medium leading-snug group-hover:text-amber-300">{video.title}</h3>
      <p className="mt-1 text-xs text-zinc-400">{video.channelTitle}</p>
    </Link>
  );
}

function RowList({ videos, withReason = false }: { videos: ProtoVideo[]; withReason?: boolean }) {
  return (
    <ul className="mt-6 grid gap-x-8 gap-y-6 xl:grid-cols-2">
      {videos.slice(0, 24).map((video) => (
        <li key={video.id}>
          <Link href={`/video/${video.id}`} className="group flex gap-4">
            <div className="w-40 shrink-0 sm:w-56">
              <Thumb video={video} />
            </div>
            <div className="min-w-0">
              <h3 className="line-clamp-2 font-medium leading-snug group-hover:text-amber-300">{video.title}</h3>
              <p className="mt-1 text-sm text-zinc-400">{video.channelTitle}</p>
              {withReason && video.reason && <p className="mt-2 line-clamp-3 text-sm text-zinc-400">{video.reason}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
