import "server-only";
import { decryptSecret, encryptSecret } from "./crypto";
import { db, unwrap } from "./db";
import { env } from "./env";

export type UserKeys = { gemini: string | null; youtube: string | null };

type Row = {
  gemini_ciphertext: string | null;
  youtube_ciphertext: string | null;
};

export async function hasGeminiConnection(userId: string): Promise<boolean> {
  const row = unwrap(
    await db().from("user_api_connections").select("gemini_ciphertext").eq("user_id", userId).maybeSingle(),
  ) as { gemini_ciphertext: string | null } | null;
  return !!row?.gemini_ciphertext;
}

export async function getUserKeys(userId: string): Promise<UserKeys> {
  const row = unwrap(
    await db().from("user_api_connections").select("gemini_ciphertext, youtube_ciphertext").eq("user_id", userId).maybeSingle(),
  ) as Row | null;
  if (!row) return { gemini: null, youtube: null };
  const gemini = row.gemini_ciphertext ? await decryptSecret(row.gemini_ciphertext) : null;
  const youtube = row.youtube_ciphertext ? await decryptSecret(row.youtube_ciphertext) : null;
  return { gemini, youtube };
}

/** Sunucu varsayılanı + kullanıcı YouTube (yoksa sunucu). */
export async function youtubeKeyFor(userId: string): Promise<string> {
  const keys = await getUserKeys(userId);
  return keys.youtube ?? env.youtubeApiKey;
}

/** Syllabus ve ön eleme için kullanıcı Gemini zorunlu; sunucu anahtarı yalnızca sahip vitrin işleri. */
export async function requireUserGemini(userId: string): Promise<string> {
  const keys = await getUserKeys(userId);
  if (!keys.gemini) throw new Error("Gemini bağlantısı gerekli.");
  return keys.gemini;
}

export async function saveGeminiKey(userId: string, apiKey: string): Promise<void> {
  const existing = unwrap(
    await db().from("user_api_connections").select("youtube_ciphertext, youtube_validated_at").eq("user_id", userId).maybeSingle(),
  ) as { youtube_ciphertext: string | null; youtube_validated_at: string | null } | null;
  const ciphertext = await encryptSecret(apiKey.trim());
  unwrap(
    await db().from("user_api_connections").upsert({
      user_id: userId,
      gemini_ciphertext: ciphertext,
      gemini_validated_at: new Date().toISOString(),
      youtube_ciphertext: existing?.youtube_ciphertext ?? null,
      youtube_validated_at: existing?.youtube_validated_at ?? null,
      updated_at: new Date().toISOString(),
    }),
  );
}

export async function saveYoutubeKey(userId: string, apiKey: string | null): Promise<void> {
  const row: Record<string, unknown> = { user_id: userId, updated_at: new Date().toISOString() };
  if (apiKey?.trim()) {
    row.youtube_ciphertext = await encryptSecret(apiKey.trim());
    row.youtube_validated_at = new Date().toISOString();
  } else {
    row.youtube_ciphertext = null;
    row.youtube_validated_at = null;
  }
  unwrap(await db().from("user_api_connections").upsert(row));
}

export async function clearGeminiKey(userId: string): Promise<void> {
  unwrap(
    await db()
      .from("user_api_connections")
      .upsert({ user_id: userId, gemini_ciphertext: null, gemini_validated_at: null, updated_at: new Date().toISOString() }),
  );
}