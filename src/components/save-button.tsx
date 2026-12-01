"use client";

import Link from "next/link";
import { useState } from "react";

export function SaveButton({
  videoId,
  initiallySaved,
  loggedIn,
  className,
}: {
  videoId: string;
  initiallySaved: boolean;
  loggedIn: boolean;
  className?: string;
}) {
  const [saved, setSaved] = useState(initiallySaved);
  const [busy, setBusy] = useState(false);
  const base =
    className ??
    "rounded-md border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 disabled:opacity-50";

  if (!loggedIn) {
    return (
      <Link href="/giris" className={base} onClick={(e) => e.stopPropagation()}>
        Kaydet
      </Link>
    );
  }

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/library`, { method: "POST" });
      if (!res.ok) return;
      const body = (await res.json()) as { saved?: boolean };
      if (typeof body.saved === "boolean") setSaved(body.saved);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" disabled={busy} onClick={(e) => void toggle(e)} aria-pressed={saved} className={base}>
      {saved ? "Kayıtlı" : "Kaydet"}
    </button>
  );
}
