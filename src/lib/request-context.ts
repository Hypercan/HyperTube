import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { touchSession } from "./session-capacity";
import { createSupabaseServerClient } from "./supabase/server";
import { contextForUser, type RequestContext } from "./user-context";

export { contextForUser, type RequestContext };

/** Logged-in Kullanıcı (Supabase Auth), looked up once per request. */
export const getUser = cache(async () => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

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
