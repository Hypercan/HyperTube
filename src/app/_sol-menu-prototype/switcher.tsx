"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";
import { VARIANTS, type Variant } from "./data";
import { Icon } from "./parts";

const KEYS = Object.keys(VARIANTS) as Variant[];

export function PrototypeSwitcher({ current }: { current: Variant }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const go = useCallback(
    (step: number) => {
      const q = new URLSearchParams(searchParams.toString());
      q.set("variant", KEYS[(KEYS.indexOf(current) + step + KEYS.length) % KEYS.length]);
      router.replace(`/?${q}`, { scroll: false });
    },
    [current, router, searchParams],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  return (
    <div className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full bg-white p-1 text-sm text-zinc-900 shadow-lg shadow-black/40 ring-1 ring-black/10">
      <button type="button" onClick={() => go(-1)} aria-label="Önceki varyant" className="grid size-8 place-items-center rounded-full hover:bg-zinc-200">
        <Icon name="left" className="size-4" />
      </button>
      <span className="px-2 font-medium whitespace-nowrap">
        {current} · {VARIANTS[current]}
      </span>
      <button type="button" onClick={() => go(1)} aria-label="Sonraki varyant" className="grid size-8 place-items-center rounded-full hover:bg-zinc-200">
        <Icon name="right" className="size-4" />
      </button>
    </div>
  );
}
