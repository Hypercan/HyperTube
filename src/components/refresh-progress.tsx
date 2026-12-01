"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import { describeRefresh, type RefreshProgress } from "@/lib/refresh-progress";

type RefreshStatus = { progress: RefreshProgress | null; cooldownSeconds: number };

const POLL_MS = 2_000;

async function fetchStatus(init?: RequestInit): Promise<RefreshStatus & { error?: string }> {
  const res = await fetch("/api/refresh", { ...init, headers: { Accept: "application/json" } });
  const body = (await res.json()) as RefreshStatus & { error?: string };
  if (!res.ok && body.error) {
    return { progress: body.progress ?? null, cooldownSeconds: body.cooldownSeconds ?? 0, error: body.error };
  }
  return body;
}

/**
 * Self-contained Akış yenileme control: starts via POST, polls GET, shows
 * "kanallar ✓ · keşif ✓ · ön eleme …". Keep page edits to rendering this component.
 */
export function RefreshProgressPanel({ allowStart = false }: { allowStart?: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<RefreshStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [watch, setWatch] = useState(0);

  const apply = useEffectEvent((next: RefreshStatus, prev: RefreshStatus | null, err?: string | null) => {
    setStatus(next);
    setError(err ?? null);
    if (next.progress?.status === "done" && prev?.progress?.status === "running") router.refresh();
  });

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let previous: RefreshStatus | null = null;

    const poll = async () => {
      try {
        const next = await fetchStatus();
        if (cancelled) return;
        apply(next, previous, next.error);
        previous = next;
        if (next.progress?.status === "running") timer = setTimeout(poll, POLL_MS);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e));
          timer = setTimeout(poll, POLL_MS);
        }
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [watch]);

  const progress = status?.progress ?? null;
  const running = progress?.status === "running";
  const cooldown = status?.cooldownSeconds ?? 0;
  const line = progress ? describeRefresh(progress) : null;
  const canStart = allowStart && !running && !starting && cooldown <= 0;

  async function start() {
    setStarting(true);
    setError(null);
    try {
      const next = await fetchStatus({ method: "POST" });
      setStatus(next);
      setError(next.error ?? null);
      if (next.progress?.status === "running") setWatch((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="grid gap-2">
      {allowStart && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canStart}
            onClick={() => void start()}
            className="rounded-md bg-amber-400 px-3 py-1.5 text-sm font-medium text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
          >
            {starting || running ? "Yenileniyor…" : "Akış'ı yenile"}
          </button>
          {cooldown > 0 && !running && (
            <p className="text-sm text-zinc-500">Yeniden denemek için {Math.ceil(cooldown / 60)} dk bekle.</p>
          )}
        </div>
      )}

      {line && (
        <p className="font-mono text-sm text-zinc-300" aria-live="polite">
          {line}
        </p>
      )}

      {progress?.status === "done" && (
        <p className="text-sm text-emerald-400">
          Akış güncellendi{progress.feedSize !== null ? ` (${progress.feedSize} video)` : ""}.
        </p>
      )}
      {progress?.status === "failed" && progress.error && <p className="text-sm text-red-300">{progress.error}</p>}
      {progress?.warnings.map((w) => (
        <p key={w} className="text-sm text-amber-300/90">
          {w}
        </p>
      ))}
      {error && <p className="text-sm text-red-300">{error}</p>}
    </div>
  );
}
