import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabasePublic } from "./env";

export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  const jar = await cookies();
  return createServerClient(supabasePublic.url, supabasePublic.anonKey, {
    cookies: {
      getAll() {
        return jar.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Component: set ignored; proxy refreshes session.
        }
      },
    },
  });
}