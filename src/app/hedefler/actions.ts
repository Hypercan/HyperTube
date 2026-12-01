"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, unwrap } from "@/lib/db";
import { invalidateScreenings } from "@/lib/pipeline";
import { requireRequestContext } from "@/lib/request-context";

function back(message: string, kind: "ok" | "hata" = "ok"): never {
  redirect(`/hedefler?${kind}=${encodeURIComponent(message)}`);
}

export async function addGoal(formData: FormData) {
  const { userId } = await requireRequestContext();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!name) back("Hedefin bir adı olmalı.", "hata");

  unwrap(await db().from("goals").insert({ name, description, user_id: userId }));
  await invalidateScreenings(userId);
  revalidatePath("/", "layout");
  back(`"${name}" hedefi eklendi. Ön eleme bir sonraki yenilemede yeniden yapılacak.`);
}

export async function updateGoal(formData: FormData) {
  const { userId } = await requireRequestContext();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!id) back("Hedef bulunamadı.", "hata");
  if (!name) back("Hedefin bir adı olmalı.", "hata");

  unwrap(
    await db().from("goals").update({ name, description }).eq("id", id).eq("user_id", userId),
  );
  await invalidateScreenings(userId);
  revalidatePath("/", "layout");
  revalidatePath("/hedefler");
  back(`"${name}" güncellendi. Ön eleme bir sonraki yenilemede yeniden yapılacak.`);
}

export async function setGoalDiscovery(formData: FormData) {
  const { userId } = await requireRequestContext();
  const id = String(formData.get("id") ?? "");
  const enabled = String(formData.get("discovery_enabled") ?? "") === "true";
  if (!id) back("Hedef bulunamadı.", "hata");

  unwrap(
    await db().from("goals").update({ discovery_enabled: enabled }).eq("id", id).eq("user_id", userId),
  );
  revalidatePath("/", "layout");
  revalidatePath("/hedefler");
  back(enabled ? "Keşif araması açıldı." : "Keşif araması kapatıldı; yenilemede bu Hedef atlanır.");
}

export async function deleteGoal(formData: FormData) {
  const { userId } = await requireRequestContext();
  unwrap(await db().from("goals").delete().eq("id", String(formData.get("id"))).eq("user_id", userId));
  await invalidateScreenings(userId);
  revalidatePath("/", "layout");
  revalidatePath("/hedefler");
  back("Hedef silindi.");
}
