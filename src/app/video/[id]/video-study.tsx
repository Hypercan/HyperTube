"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NotePanel } from "./note-editor";

const POSITION_SAVE_MS = 5000;

type YTPlayer = {
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  getCurrentTime(): number;
  destroy(): void;
};
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      playerVars?: Record<string, number>;
      events?: { onReady?: () => void };
    },
  ) => YTPlayer;
};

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

export function VideoStudy({
  videoId,
  loggedIn,
  canChat,
  startSeconds = 0,
  header,
}: {
  videoId: string;
  loggedIn: boolean;
  canChat: boolean;
  startSeconds?: number;
  header: React.ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatReply, setChatReply] = useState<string | null>(null);
  const [chatBusy, setChatBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const host = container.current;
    const target = document.createElement("div");
    host?.appendChild(target);
    const resumeAt = Math.max(0, Math.floor(startSeconds));
    loadIframeApi().then((YT) => {
      if (cancelled) return;
      player.current = new YT.Player(target, {
        videoId,
        playerVars: { rel: 0, ...(resumeAt > 0 ? { start: resumeAt } : {}) },
        events: {
          onReady: () => {
            if (resumeAt > 0) player.current?.seekTo(resumeAt, true);
          },
        },
      });
    });
    return () => {
      cancelled = true;
      player.current?.destroy();
      player.current = null;
      host?.replaceChildren();
    };
  }, [videoId, startSeconds]);

  useEffect(() => {
    if (!loggedIn) return;
    const timer = setInterval(() => {
      const seconds = player.current?.getCurrentTime?.();
      if (seconds == null || seconds < 1) return;
      void fetch(`/api/videos/${videoId}/history`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ positionSeconds: seconds }),
        keepalive: true,
      });
    }, POSITION_SAVE_MS);
    return () => clearInterval(timer);
  }, [videoId, loggedIn]);

  const seek = useCallback((seconds: number) => {
    player.current?.seekTo(seconds, true);
    player.current?.playVideo();
  }, []);

  const currentTime = useCallback(() => player.current?.getCurrentTime?.() ?? 0, []);

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    setChatBusy(true);
    setChatReply(null);
    try {
      const res = await fetch(`/api/videos/${videoId}/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: chatInput }),
      });
      const body = (await res.json()) as { reply?: string; error?: string };
      setChatReply(body.reply ?? body.error ?? "Yanıt alınamadı.");
    } finally {
      setChatBusy(false);
    }
  };

  return (
    <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <div className="aspect-video overflow-hidden rounded-lg bg-black">
          <div ref={container} className="size-full [&_iframe]:size-full" />
        </div>
        {header}
      </div>

      <aside className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-5 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
        {loggedIn ? (
          <NotePanel key={videoId} videoId={videoId} onSeek={seek} currentTime={currentTime} />
        ) : (
          <p className="text-sm text-zinc-400">
            Bu video için kendi notunu almak ve Video sohbetini kullanmak için{" "}
            <a href="/giris" className="text-amber-400 underline">
              giriş yap
            </a>
            .
          </p>
        )}
        {loggedIn && (
          <div className="mt-6 border-t border-zinc-800 pt-4">
            {canChat ? (
              <div className="grid gap-2">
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
            ) : (
              <p className="text-xs text-zinc-500">
                Video sohbeti için{" "}
                <a href="/ayarlar" className="text-amber-400 underline">
                  Ayarlar
                </a>
                &apos;dan Gemini anahtarını ekle.
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
