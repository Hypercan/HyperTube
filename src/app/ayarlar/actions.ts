"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { addCandidates } from "@/lib/candidates";
import { clearGeminiKey, hasGeminiConnection, saveGeminiKey, saveYoutubeKey, youtubeKeyFor } from "@/lib/credentials";
import { getProfile } from "@/lib/profile";
import { requireUserScope } from "@/lib/tenancy";
import { validateGeminiKey, validateYoutubeKey } from "@/lib/validate-keys";
import { setDemoVitrine } from "@/lib/vitrine";
import { parseVideoInput } from "@/lib/video-input";
import { parseChannelInput } from "@/lib/channel-input";
import { db, unwrap } from "@/lib/db";
import { friendlyGeminiError } from "@/lib/gemini";
import { manualPipelineCooldownSeconds, markManualPipelineRun } from "@/lib/pipeline-cooldown";
import { invalidateScreenings, runDailyPipeline } from "@/lib/pipeline";
import { fetchChannel } from "@/lib/youtube";

function back(message: string, kind: "ok" | "hata" = "ok"): never {
  redirect(`/ayarlar?${kind}=${encodeURIComponent(message)}`);
}

export async function addGoal(formData: FormData) {
  await requireSession();
  const { userId } = await requireUserScope();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!name) back("Hedefin bir adı olmalı.", "hata");

  unwrap(await db().from("goals").insert({ name, description, user_id: userId }));
  await invalidateScreenings();
  revalidatePath("/", "layout");
  back(`"${name}" hedefi eklendi. Ön eleme bir sonraki yenilemede yeniden yapılacak.`);
}

export async function deleteGoal(formData: FormData) {
  await requireSession();
  const { userId } = await requireUserScope();
  unwrap(await db().from("goals").delete().eq("id", String(formData.get("id"))).eq("user_id", userId));
  await invalidateScreenings();
  revalidatePath("/", "layout");
  back("Hedef silindi.");
}

export async function addChannel(formData: FormData) {
  await requireSession();
  const { userId } = await requireUserScope();
  const ref = parseChannelInput(String(formData.get("channel") ?? ""));
  if (!ref) back("Kanal tanınmadı. Kanal linki, @handle ya da UC… ile başlayan kanal ID'si girin.", "hata");

  let channel;
  try {
    channel = await fetchChannel(ref);
  } catch (error) {
    back(`YouTube'a ulaşılamadı: ${error instanceof Error ? error.message : String(error)}`, "hata");
  }
  if (!channel) back("YouTube'da böyle bir kanal bulunamadı.", "hata");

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
  revalidatePath("/ayarlar");
  back(`${channel.title} kaynak kanal olarak eklendi.`);
}

export async function deleteChannel(formData: FormData) {
  await requireSession();
  const { userId } = await requireUserScope();
  const id = String(formData.get("id"));
  unwrap(await db().from("videos").delete().eq("channel_id", id));
  unwrap(await db().from("channels").delete().eq("id", id).eq("user_id", userId));
  revalidatePath("/", "layout");
  back("Kanal ve videoları silindi.");
}

export async function refreshFeed() {
  await requireSession();
  const { userId } = await requireUserScope();
  const profile = await getProfile(userId);
  if (!(await hasGeminiConnection(userId)) && !profile?.is_owner) {
    back("Kendi Akış'ın için önce Gemini anahtarını kaydet.", "hata");
  }
  const cooldown = await manualPipelineCooldownSeconds();
  if (cooldown > 0) back(`Akış yenilemesi için ${Math.ceil(cooldown / 60)} dakika beklemen gerek.`, "hata");
  await markManualPipelineRun();
  let report;
  try {
    report = await runDailyPipeline({ budgetMs: 150_000, userId });
  } catch (error) {
    back(`Yenileme yarıda kaldı: ${friendlyGeminiError(error)}`, "hata");
  }
  revalidatePath("/", "layout");

  const summary = `${report.newVideos} kanal adayı, ${report.discovered} keşif adayı, ${report.screened} ön eleme, Akış'ta ${report.feedSize} video.`;
  if (report.screeningError) back(`Akış güncellendi (${summary}) Ön eleme durdu: ${report.screeningError}`, "hata");
  if (report.discoveryError) back(`Akış güncellendi (${summary}) Keşif araması yapılamadı: ${report.discoveryError}`, "hata");
  if (report.pending > 0) back(`Akış güncellendi: ${summary} ${report.pending} aday hâlâ sırada; kalanlar için Yenile'ye tekrar bas.`);
  back(`Akış yenilendi: ${summary}`);
}

export async function saveGeminiConnection(formData: FormData) {
  await requireSession();
  const { userId } = await requireUserScope();
  const key = String(formData.get("gemini") ?? "").trim();
  if (!key) back("Gemini anahtarı boş olamaz.", "hata");
  try {
    await validateGeminiKey(key);
    await saveGeminiKey(userId, key);
  } catch (e) {
    back(`Gemini anahtarı geçersiz: ${e instanceof Error ? e.message : String(e)}`, "hata");
  }
  revalidatePath("/ayarlar");
  back("Gemini bağlantısı kaydedildi.");
}

export async function saveYoutubeConnection(formData: FormData) {
  await requireSession();
  const { userId } = await requireUserScope();
  const key = String(formData.get("youtube") ?? "").trim();
  if (!key) {
    await saveYoutubeKey(userId, null);
    revalidatePath("/ayarlar");
    return back("YouTube bağlantısı kaldırıldı (sunucu varsayılanı kullanılır).");
  }
  try {
    await validateYoutubeKey(key);
    await saveYoutubeKey(userId, key);
  } catch (e) {
    back(`YouTube anahtarı geçersiz: ${e instanceof Error ? e.message : String(e)}`, "hata");
  }
  revalidatePath("/ayarlar");
  back("YouTube bağlantısı kaydedildi.");
}

export async function removeGeminiConnection() {
  await requireSession();
  const { userId } = await requireUserScope();
  await clearGeminiKey(userId);
  revalidatePath("/ayarlar");
  back("Gemini bağlantısı silindi.");
}

export async function updateDemoVitrine(formData: FormData) {
  await requireSession();
  const scope = await requireUserScope();
  if (!scope.isOwner) back("Yalnızca sahip demo vitrinini düzenleyebilir.", "hata");
  const tokens = String(formData.get("videos") ?? "")
    .split(/[\s,]+/g)
    .filter(Boolean);
  const invalid = tokens.filter((t) => !parseVideoInput(t));
  if (invalid.length) back(`YouTube video linki değil: ${invalid.slice(0, 3).join(", ")}`, "hata");
  const ids = [...new Set(tokens.map((t) => parseVideoInput(t)!))];
  if (!ids.length) back("En az bir video linki gir.", "hata");
  if (ids.length > 20) back("En fazla 20 video.", "hata");

  let saved: string[];
  try {
    await addCandidates(ids, "search", await youtubeKeyFor(scope.userId));
    const stored = new Set(
      (unwrap(await db().from("videos").select("id").in("id", ids)) as { id: string }[]).map((v) => v.id),
    );
    saved = ids.filter((id) => stored.has(id));
    if (saved.length) await setDemoVitrine(saved);
  } catch (error) {
    back(`Vitrin kaydedilemedi: ${(error as Error).message.slice(0, 160)}`, "hata");
  }
  if (!saved.length) back("Videolar bulunamadı (silinmiş, gizli, Shorts veya canlı yayın olabilir).", "hata");
  revalidatePath("/");
  revalidatePath("/ayarlar");
  const skipped = ids.length - saved.length;
  back(
    skipped
      ? `Demo vitrini güncellendi (${saved.length} video). ${skipped} video atlandı: bulunamadı, Shorts veya canlı yayın.`
      : `Demo vitrini güncellendi (${saved.length} video).`,
  );
}
