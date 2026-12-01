"use client";

import { useEffect, useRef, useState } from "react";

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

export function VideoStudy({
  videoId,
  loggedIn,
  canChat,
  header,
}: {
  videoId: string;
  loggedIn: boolean;
  canChat: boolean;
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
    loadIframeApi().then((YT) => {
      if (!cancelled) player.current = new YT.Player(target, { videoId, playerVars: { rel: 0 } });
    });
    return () => {
      cancelled = true;
      player.current?.destroy();
      player.current = null;
      host?.replaceChildren();
    };
  }, [videoId]);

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

      {loggedIn && (
        <aside className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-5 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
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
        </aside>
      )}
    </div>
  );
}
