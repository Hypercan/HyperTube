"use client";

import { useCallback, useEffect, useRef } from "react";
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
  startSeconds = 0,
  header,
}: {
  videoId: string;
  loggedIn: boolean;
  startSeconds?: number;
  header: React.ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);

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
            Bu video için kendi notunu almak için{" "}
            <a href="/giris" className="text-amber-400 underline">
              giriş yap
            </a>
            .
          </p>
        )}
      </aside>
    </div>
  );
}
