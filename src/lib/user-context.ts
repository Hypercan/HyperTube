import "server-only";
import { getUserKeys } from "./credentials";
import { env } from "./env";
import { resolveKeys, type Keys } from "./key-policy";
import { getProfile } from "./profile";

export type RequestContext = { userId: string; isOwner: boolean } & Keys;

/** The same context without a request, for the daily job and scripts; no Next imports here, so it runs outside Next too. */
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
