import "server-only";
import { redirect } from "next/navigation";
import { acquireSession, touchSession } from "./session-capacity";
import { createSupabaseServerClient } from "./supabase/server";

export async function getUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** Logged-in Kullanıcı (Supabase Auth). */
export async function hasSession(): Promise<boolean> {
  return !!(await getUser());
}

export async function requireSession(): Promise<void> {
  const user = await getUser();
  if (!user) redirect("/giris");
  if (!(await touchSession(user.id))) redirect("/bekleme");
}

/** OAuth callback sonrası kapasite yuvası. */
export async function ensureSessionAfterLogin(userId: string): Promise<"active" | "waiting"> {
  return (await acquireSession(userId)) === "waiting" ? "waiting" : "active";
}