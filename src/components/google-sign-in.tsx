"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function GoogleSignIn({ error }: { error?: boolean }) {
  async function signIn() {
    const supabase = createSupabaseBrowserClient();
    const redirectTo = `${window.location.origin}/auth/callback`;
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <p className="text-sm text-red-400">Giriş tamamlanamadı. Tekrar dene.</p>}
      <button
        type="button"
        onClick={() => void signIn()}
        className="rounded-md bg-amber-400 px-3 py-2 font-medium text-zinc-950 hover:bg-amber-300"
      >
        Google ile giriş yap
      </button>
    </div>
  );
}