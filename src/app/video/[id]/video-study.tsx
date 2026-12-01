"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatDuration } from "@/lib/duration";
import type { Syllabus, SyllabusState } from "@/lib/syllabus";

type SyllabusItem = {
  id: string;
  content: Syllabus;
  score: number;
  author_user_id: string | null;
};

type SyllabusPayload = {
  syllabi: SyllabusItem[];
  job: SyllabusState;
  canGenerate: boolean;
};

type YTPlayer = { seekTo(seconds: number, allowSeekAhead: boolean): void; playVideo(): void; destroy(): void };
type YTNamespace = { Player: new (el: HTMLElement, options: { videoId: string; playerVars?: Record<string, number> }) => YTPlayer };

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function loadIframeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT!);
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });
}

const POLL_MS = 2_500;

async function loadPayload(videoId: string): Promise<SyllabusPayload> {
  const res = await fetch(`/api/videos/${videoId}/syllabi`, { cache: "no-store" });
  return (await res.json()) as SyllabusPayload;
}

export function VideoStudy({
  video,
  loggedIn,
  userId,
  header,
}: {
  video: { id: string; title: string; durationSeconds: number };
  loggedIn: boolean;
  userId?: string;
  header: React.ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const [payload, setPayload] = useState<SyllabusPayload | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatReply, setChatReply] = useState<string | null>(null);
  const [chatBusy, setChatBusy] = useState(false);

  const refresh = useCallback(async () => {
    const data = await loadPayload(video.id);
    setPayload(data);
    setSelectedId((cur) => cur ?? data.syllabi[0]?.id ?? null);
  }, [video.id]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    let cancelled = false;
    const host = container.current;
    const target = document.createElement("div");
    host?.appendChild(target);
    loadIframeApi().then((YT) => {
      if (!cancelled) player.current = new YT.Player(target, { videoId: video.id, playerVars: { rel: 0 } });
    });
    return () => {
      cancelled = true;
      player.current?.destroy();
      player.current = null;
      host?.replaceChildren();
    };
  }, [video.id]);

  const running = payload?.job.status === "running";
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(timer);
  }, [running, refresh]);

  const start = async () => {
    setPayload((p) => (p ? { ...p, job: { status: "running", startedAt: new Date().toISOString() } } : p));
    const res = await fetch(`/api/videos/${video.id}/syllabi`, { method: "POST" });
    const body = (await res.json()) as SyllabusState | { error: string };
    if ("error" in body) setPayload((p) => (p ? { ...p, job: { status: "failed", error: body.error } } : p));
    else setPayload((p) => (p ? { ...p, job: body } : p));
  };

  const vote = async (syllabusId: string, value: 1 | -1) => {
    if (!loggedIn) return;
    await fetch(`/api/syllabi/${syllabusId}/vote`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ value }),
    });
    await refresh();
  };

  const remove = async (syllabusId: string) => {
    const res = await fetch(`/api/syllabi/${syllabusId}`, { method: "DELETE" });
    if (res.ok) await refresh();
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    setChatBusy(true);
    setChatReply(null);
    try {
      const res = await fetch(`/api/videos/${video.id}/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: chatInput, syllabusId: selectedId }),
      });
      const body = (await res.json()) as { reply?: string; error?: string };
      setChatReply(body.reply ?? body.error ?? "Yanıt alınamadı.");
    } finally {
      setChatBusy(false);
    }
  };

  const seek = (seconds: number) => {
    player.current?.seekTo(seconds, true);
    player.current?.playVideo();
  };

  const selected = payload?.syllabi.find((s) => s.id === selectedId) ?? payload?.syllabi[0];

  return (
    <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <div className="aspect-video overflow-hidden rounded-lg bg-black">
          <div ref={container} className="size-full [&_iframe]:size-full" />
        </div>
        {header}
      </div>

      <aside className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-5 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
        <p className="text-[11px] uppercase tracking-wide text-amber-400/90">Syllabus</p>

        {!payload && <p className="mt-4 animate-pulse text-sm text-zinc-400">Yükleniyor…</p>}

        {payload && payload.syllabi.length > 1 && (
          <ul className="mt-3 grid gap-1 text-xs">
            {payload.syllabi.map((s) => (
              <li key={s.id} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={`flex-1 truncate rounded px-2 py-1 text-left ${selectedId === s.id ? "bg-zinc-800" : "hover:bg-zinc-800/60"}`}
                >
                  Skor {s.score} · {s.content.mainIdea.slice(0, 48)}…
                </button>
                {loggedIn && (
                  <>
                    <button type="button" onClick={() => void vote(s.id, 1)} className="text-emerald-400">
                      ↑
                    </button>
                    <button type="button" onClick={() => void vote(s.id, -1)} className="text-red-400">
                      ↓
                    </button>
                  </>
                )}
                {userId && s.author_user_id === userId && (
                  <button type="button" onClick={() => void remove(s.id)} className="text-zinc-500">
                    Sil
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {payload?.canGenerate && payload.job.status !== "running" && (
          <button
            type="button"
            onClick={() => void start()}
            className="mt-4 w-full rounded-md bg-amber-400 px-3 py-2 text-sm font-medium text-zinc-950 hover:bg-amber-300"
          >
            Syllabus üret
          </button>
        )}

        {!payload?.canGenerate && loggedIn && (
          <p className="mt-3 text-xs text-zinc-500">
            Kendi syllabus&apos;unu üretmek için{" "}
            <a href="/ayarlar" className="text-amber-400 underline">
              Ayarlar
            </a>
            &apos;dan Gemini anahtarını ekle.
          </p>
        )}

        {payload?.job.status === "running" && <Running startedAt={payload.job.startedAt} />}
        {payload?.job.status === "failed" && (
          <p className="mt-3 text-sm text-red-300">{payload.job.error}</p>
        )}

        {payload && selected && payload.job.status !== "running" && <SyllabusView syllabus={selected.content} onSeek={seek} />}

        {loggedIn && payload?.canGenerate && selected && (
          <div className="mt-6 grid gap-2 border-t border-zinc-800 pt-4">
            <p className="text-[11px] uppercase tracking-wide text-zinc-500">Video sohbeti</p>
            <textarea
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              rows={2}
              placeholder="Videoyla ilgili soru sor…"
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm"
            />
            <button
              type="button"
              disabled={chatBusy}
              onClick={() => void sendChat()}
              className="justify-self-start rounded-md border border-zinc-600 px-3 py-1 text-sm hover:border-zinc-400"
            >
              {chatBusy ? "Yanıtlanıyor…" : "Gönder"}
            </button>
            {chatReply && <p className="text-sm text-zinc-300">{chatReply}</p>}
          </div>
        )}
      </aside>
    </div>
  );
}

function Running({ startedAt }: { startedAt: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, []);
  const elapsed = Math.max(0, Math.round((now - Date.parse(startedAt)) / 1000));
  return (
    <div className="mt-4 text-sm text-zinc-300">
      <p className="animate-pulse">Syllabus hazırlanıyor… {formatDuration(elapsed)}</p>
      <p className="mt-1 text-xs text-zinc-500">Kısa videolarda genelde 1–2 dk; hedef hızlı geri bildirim.</p>
    </div>
  );
}

function SyllabusView({ syllabus, onSeek }: { syllabus: Syllabus; onSeek: (seconds: number) => void }) {
  return (
    <div className="mt-3 grid gap-6 text-sm">
      <section>
        <h2 className="mb-1 font-semibold text-zinc-100">Ana fikir</h2>
        <p className="leading-relaxed text-zinc-300">{syllabus.mainIdea}</p>
      </section>
      <section>
        <h2 className="mb-2 font-semibold text-zinc-100">Bölümler</h2>
        <ol className="grid gap-1">
          {syllabus.chapters.map((chapter) => (
            <li key={`${chapter.startSeconds}-${chapter.title}`}>
              <button
                type="button"
                onClick={() => onSeek(chapter.startSeconds)}
                className="flex w-full gap-3 rounded-md px-2 py-1.5 text-left hover:bg-zinc-800"
              >
                <span className="w-14 shrink-0 font-mono text-xs leading-5 text-amber-400">{formatDuration(chapter.startSeconds)}</span>
                <span className="text-zinc-200">{chapter.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}