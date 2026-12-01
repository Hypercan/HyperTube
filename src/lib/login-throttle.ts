import "server-only";
import { cookies } from "next/headers";
import { packSignedCookie, unpackSignedCookie } from "./signed-cookie";

export const LOGIN_THROTTLE_COOKIE = "hypertube_login_throttle";

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60_000;

type ThrottleState = { attempts: number; lockedUntil: number };

async function readState(): Promise<ThrottleState> {
  const jar = await cookies();
  const parsed = await unpackSignedCookie<ThrottleState>(jar.get(LOGIN_THROTTLE_COOKIE)?.value);
  if (!parsed || typeof parsed.attempts !== "number" || typeof parsed.lockedUntil !== "number") {
    return { attempts: 0, lockedUntil: 0 };
  }
  return parsed;
}

async function writeState(state: ThrottleState): Promise<void> {
  const jar = await cookies();
  jar.set(LOGIN_THROTTLE_COOKIE, await packSignedCookie(state), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/giris",
    maxAge: LOCKOUT_MS / 1000,
  });
}

/** Returns remaining lockout seconds, or 0 when login may proceed. */
export async function loginLockoutSeconds(): Promise<number> {
  const state = await readState();
  const left = state.lockedUntil - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
}

export async function assertLoginAllowed(): Promise<void> {
  if ((await loginLockoutSeconds()) > 0) {
    throw new Error("LOCKED");
  }
}

export async function clearLoginThrottle(): Promise<void> {
  const jar = await cookies();
  jar.delete(LOGIN_THROTTLE_COOKIE);
}

export async function recordFailedLogin(): Promise<number> {
  const state = await readState();
  const attempts = state.attempts + 1;
  const lockedUntil = attempts >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
  await writeState({ attempts, lockedUntil });
  return lockedUntil > 0 ? Math.ceil(LOCKOUT_MS / 1000) : 0;
}