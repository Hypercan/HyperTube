import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getUserKeys } from "./credentials";
import { env } from "./env";
import { resolveKeys, type Keys } from "./key-policy";
import { getProfile } from "./profile";
import { touchSession } from "./session-capacity";
import { createSupabaseServerClient } from "./supabase/server";

export type RequestContext = { userId: string; isOwner: boolean } & Keys;

/** Logged-in Kullanıcı (Supabase Auth), looked up once per request. */
export const getUser = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** The same context without a request, for the daily job. */
export async function contextForUser(userId: string): Promise<RequestContext> {
  const [profile, stored] = await Promise.all([getProfile(userId), getUserKeys(userId)]);
  const isOwner = profile?.is_owner ?? false;
  const keys = resolveKeys({
    stored,
    isOwner,
    server: { gemini: () => env.geminiApiKey, youtube: () => env.youtubeApiKey },
  });
  return { userId, isOwner, ...keys };
}

/** Null for visitors. */
export const getRequestContext = cache(async (): Promise<RequestContext | null> => {
  const user = await getUser();
  return user ? contextForUser(user.id) : null;
});

/** For Server Actions: sends visitors to /giris and Kullanıcılar without a session slot to /bekleme. */
export async function requireRequestContext(): Promise<RequestContext> {
  const user = await getUser();
  if (!user) redirect("/giris");
  if (!(await touchSession(user.id))) redirect("/bekleme");
  return (await getRequestContext())!;
}
