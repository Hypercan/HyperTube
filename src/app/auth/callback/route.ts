import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureSessionAfterLogin } from "@/lib/auth";
import { syncOwnerProfile } from "@/lib/profile";
import { supabasePublic } from "@/lib/supabase/env";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const jar = await cookies();
    const supabase = createServerClient(supabasePublic.url, supabasePublic.anonKey, {
      cookies: {
        getAll() {
          return jar.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => jar.set(name, value, options));
        },
      },
    });
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await syncOwnerProfile(user.id, user.email);
        const slot = await ensureSessionAfterLogin(user.id);
        if (slot === "waiting") return NextResponse.redirect(`${origin}/bekleme`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/giris?hata=1`);
}