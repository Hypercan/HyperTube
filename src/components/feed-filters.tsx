"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/icon";
import {
  DURATION_FILTERS,
  WATCH_FILTERS,
  parseDurationFilter,
  parseWatchFilter,
  type DurationFilter,
  type WatchFilter,
} from "@/lib/duration";

type Props = {
  /** Extra query keys to keep when changing filters (e.g. hedef, q). */
  keep?: string[];
  /** Show the İzleme section (Akış). Search has no watch history for results yet. */
  showWatch?: boolean;
};

function optionClass(active: boolean) {
  return `rounded-md px-3 py-1.5 text-left text-sm ${active ? "bg-zinc-800 text-zinc-50" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"}`;
}

export function FeedFilters({ keep = [], showWatch = false }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);

  const duration = parseDurationFilter(searchParams.get("sure") ?? undefined);
  const watch = parseWatchFilter(searchParams.get("izleme") ?? undefined);
  const activeCount = (duration !== "hepsi" ? 1 : 0) + (showWatch && watch !== "hepsi" ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    // Defer so the opening click does not immediately close the panel.
    const timer = window.setTimeout(() => {
      document.addEventListener("pointerdown", onPointer);
      document.addEventListener("keydown", onKey);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function hrefFor(next: { sure?: DurationFilter; izleme?: WatchFilter }) {
    const q = new URLSearchParams();
    for (const key of keep) {
      const value = searchParams.get(key);
      if (value) q.set(key, value);
    }
    const sure = next.sure ?? duration;
    const izleme = next.izleme ?? watch;
    if (sure !== "hepsi") q.set("sure", sure);
    if (showWatch && izleme !== "hepsi") q.set("izleme", izleme);
    const s = q.toString();
    return s ? `${pathname}?${s}` : pathname;
  }

  function choose(next: { sure?: DurationFilter; izleme?: WatchFilter }) {
    router.push(hrefFor(next));
    setOpen(false);
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
          activeCount || open
            ? "border-zinc-500 bg-zinc-900 text-zinc-100"
            : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
        }`}
      >
        <Icon name="filter" className="size-4" />
        Filtreler
        {activeCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-amber-400 text-[11px] font-medium text-zinc-950">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Filtreler"
          className="absolute top-full left-0 z-50 mt-2 w-72 whitespace-normal rounded-xl border border-zinc-800 bg-[#121214] p-4 shadow-xl shadow-black/40"
        >
          <section className="grid gap-1">
            <h2 className="mb-1 px-1 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">Süre</h2>
            {(Object.keys(DURATION_FILTERS) as DurationFilter[]).map((key) => (
              <button key={key} type="button" className={optionClass(key === duration)} onClick={() => choose({ sure: key })}>
                {DURATION_FILTERS[key].label}
              </button>
            ))}
          </section>

          {showWatch && (
            <section className="mt-4 grid gap-1 border-t border-zinc-800 pt-4">
              <h2 className="mb-1 px-1 text-[11px] font-medium tracking-wide text-zinc-500 uppercase">İzleme</h2>
              {(Object.keys(WATCH_FILTERS) as WatchFilter[]).map((key) => (
                <button key={key} type="button" className={optionClass(key === watch)} onClick={() => choose({ izleme: key })}>
                  {WATCH_FILTERS[key].label}
                </button>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
