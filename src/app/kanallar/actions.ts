"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseChannelInput } from "@/lib/channel-input";
import { db, unwrap } from "@/lib/db";
import { requireRequestContext } from "@/lib/request-context";
import { fetchChannel } from "@/lib/youtube";
import type { YoutubeChannel } from "@/lib/youtube";

function back(message: string, kind: "ok" | "hata" = "ok"): never {
  redirect(`/kanallar?${kind}=${encodeURIComponent(message)}`);
}

async function saveChannel(userId: string, channel: YoutubeChannel): Promise<void> {
  unwrap(
    await db().from("channels").upsert({
      id: channel.id,
      user_id: userId,
      title: channel.title,
      handle: channel.handle,
      uploads_playlist_id: channel.uploadsPlaylistId,
      thumbnail_url: channel.thumbnailUrl,
    }),
  );
  revalidatePath("/", "layout");
}

export async function addChannel(formData: FormData) {
  const { userId, youtube } = await requireRequestContext();
  const ref = parseChannelInput(String(formData.get("channel") ?? ""));
  if (!ref) back("Kanal tanınmadı. Kanal linki, @handle ya da UC… ile başlayan kanal ID'si girin.", "hata");

  let channel;
  try {
    channel = await fetchChannel(ref, youtube);
  } catch (error) {
    back(`YouTube'a ulaşılamadı: ${error instanceof Error ? error.message : String(error)}`, "hata");
  }
  if (!channel) back("YouTube'da böyle bir kanal bulunamadı.", "hata");

  await saveChannel(userId, channel);
  back(`${channel.title} kaynak kanal olarak eklendi.`);
}

export async function addChannelById(formData: FormData) {
  const { userId, youtube } = await requireRequestContext();
  const id = String(formData.get("channelId") ?? "").trim();
  if (!id) back("Kanal seçilmedi.", "hata");

  let channel;
  try {
    channel = await fetchChannel({ kind: "id", value: id }, youtube);
  } catch (error) {
    back(`YouTube'a ulaşılamadı: ${error instanceof Error ? error.message : String(error)}`, "hata");
  }
  if (!channel) back("YouTube'da böyle bir kanal bulunamadı.", "hata");

  await saveChannel(userId, channel);
  const returnTo = String(formData.get("returnTo") ?? "").trim();
  if (returnTo.startsWith("/video/")) {
    revalidatePath(returnTo);
    redirect(returnTo);
  }
  back(`${channel.title} kaynak kanal olarak eklendi.`);
}

export async function deleteChannel(formData: FormData) {
  const { userId } = await requireRequestContext();
  unwrap(await db().from("channels").delete().eq("user_id", userId).eq("id", String(formData.get("id"))));
  revalidatePath("/", "layout");
  back("Kanal silindi.");
}
