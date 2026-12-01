"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function BeklemePage() {
  const router = useRouter();
  const [message, setMessage] = useState("Sırada bekliyorsun…");

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      const res = await fetch("/api/session/status", { cache: "no-store" });
      const body = (await res.json()) as { status: string };
      if (cancelled) return;
      if (body.status === "active") {
        router.replace("/");
        return;
      }
      if (body.status === "anonymous") {
        router.replace("/giris");
        return;
      }
      setMessage("Şu an 100 kişi aktif. Yer açılınca otomatik gireceksin.");
    };
    void poll();
    const timer = setInterval(() => void poll(), 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [router]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-semibold">Giriş kuyruğu</h1>
      <p className="animate-pulse text-sm text-zinc-400">{message}</p>
      <p className="text-xs text-zinc-500">Oturumlar 60 dakikada bir yenilenir.</p>
    </main>
  );
}