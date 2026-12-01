"use server";

import { revalidatePath } from "next/cache";
import { requireRequestContext } from "@/lib/request-context";
import { deleteWatchHistory } from "@/lib/watch-history-store";

export async function deleteFromGecmis(formData: FormData): Promise<void> {
  const videoId = String(formData.get("videoId") ?? "");
  if (!videoId) return;
  const { userId } = await requireRequestContext();
  await deleteWatchHistory(userId, videoId);
  revalidatePath("/gecmis");
}
