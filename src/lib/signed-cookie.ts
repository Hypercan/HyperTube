import "server-only";

const encoder = new TextEncoder();

function signingSecret(): string {
  const value = process.env.CRON_SECRET;
  if (!value) throw new Error("CRON_SECRET eksik");
  return value;
}

async function sign(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(signingSecret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Buffer.from(signature).toString("base64url");
}

/** HMAC-signed cookie value so clients cannot reset server-side throttle counters. */
export async function packSignedCookie(data: object): Promise<string> {
  const json = JSON.stringify(data);
  const payload = Buffer.from(json, "utf8").toString("base64url");
  return `${payload}.${await sign(payload)}`;
}

export async function unpackSignedCookie<T extends object>(value: string | undefined): Promise<T | null> {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 1) return null;
  const payload = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const expected = await sign(payload);
  if (sig.length !== expected.length) return null;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  if (diff !== 0) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}