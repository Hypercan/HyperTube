import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { releaseSession } from "@/lib/session-capacity";
import { supabasePublic } from "@/lib/supabase/env";

export async function POST(request: Request) {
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
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) await releaseSession(user.id);
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/giris", request.url), { status: 303 });
}