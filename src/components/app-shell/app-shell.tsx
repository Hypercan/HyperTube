"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";

/**
 * Top bar and sol menü around every page. Wide screens show the menu, which collapses to `rail`;
 * medium screens show `rail`; narrow screens open `menu` as a drawer.
 */
export function AppShell({
  actions,
  rail,
  menu,
  children,
}: {
  actions: React.ReactNode;
  rail: React.ReactNode;
  menu: React.ReactNode;
  children: React.ReactNode;
}) {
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

  function closeOnNavigate(e: React.MouseEvent) {
    if ((e.target as Element).closest("a")) setDrawerOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-[#0b0b0c] px-3 sm:gap-4 sm:px-4">
        <button type="button" onClick={toggleMenu} aria-label="Menü" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-zinc-800">
          <Icon name="menu" />
        </button>
        <Logo />
        {actions}
      </header>

      <div className="flex">
        <aside className={`sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 overflow-y-auto md:block md:w-[72px] ${mini ? "" : "lg:w-60"}`}>
          <div className={mini ? "" : "lg:hidden"}>{rail}</div>
          <div className={mini ? "hidden" : "hidden px-3 pb-6 lg:block"}>{menu}</div>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>

      <div inert={!drawerOpen} className="lg:hidden">
        <div
          onClick={() => setDrawerOpen(false)}
          className={`fixed inset-0 z-40 bg-black/60 transition-opacity motion-reduce:transition-none ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menü"
          onClick={closeOnNavigate}
          className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col bg-zinc-950 transition-transform motion-reduce:transition-none ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-14 shrink-0 items-center gap-3 px-3">
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Menüyü kapat" className="grid size-10 place-items-center rounded-full hover:bg-zinc-800">
              <Icon name="menu" />
            </button>
            <Logo />
          </div>
          <div className="overflow-y-auto px-3 pb-6">{menu}</div>
        </div>
      </div>
    </>
  );
}

function Logo() {
  return (
    <Link href="/" className="shrink-0 font-semibold tracking-tight text-zinc-100">
      Hyper<span className="text-amber-400">Tube</span>
    </Link>
  );
}
