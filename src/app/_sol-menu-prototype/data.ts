// PROTOTYPE (ticket 05): three sol menü + Akış variants on `/?variant=A|B|C`. Moves to `prototype/sol-menu` once one is chosen.
import type { DurationFilter } from "@/lib/duration";

export const VARIANTS = { A: "Klasik", B: "Hedef merkezli", C: "Okuma" } as const;
export type Variant = keyof typeof VARIANTS;

export function prototypeVariant(value: unknown): Variant | null {
  return typeof value === "string" && value in VARIANTS ? (value as Variant) : null;
}

export const PAGES = {
  kesfet: { label: "Keşfet", description: "Henüz eklemediğin kanallardan, Hedeflerinle ilgili videolar. Yeni Kaynak kanal bulmak için." },
  kutuphane: { label: "Kütüphane", description: "Sonra izlemek için kaydettiğin videolar, kaydetme sırasıyla." },
  gecmis: { label: "Geçmiş", description: "Açtığın videolar, en son açılandan geriye; kaldığın yer ve notunun ilk satırıyla." },
  hedefler: { label: "Hedefler", description: "Hedeflerini ad ve açıklamasıyla düzenle, sil, Keşif aramasını aç ya da kapat." },
  kanallar: { label: "Kanallar", description: "Kaynak kanallarının videoları, en yeniden eskiye; Ön eleme puanı yalnızca rozet." },
} as const;
export type PageKey = keyof typeof PAGES;

export type ProtoVideo = {
  id: string;
  title: string;
  channelTitle: string;
  durationSeconds: number;
  thumbnailUrl: string | null;
  goalId: string | null;
  goalName: string | null;
  reason: string | null;
  discovered: boolean;
};

export type ProtoGoal = { id: string; name: string; description: string; count: number };
export type ProtoChannel = { id: string; title: string; thumbnailUrl: string | null };

export type ProtoData = {
  variant: Variant;
  signedIn: boolean;
  /** False when the Demo vitrini stands in for the Akış. */
  personal: boolean;
  user: { name: string; avatarUrl: string | null } | null;
  goals: ProtoGoal[];
  channels: ProtoChannel[];
  /** Already narrowed to the süre filter, not to the selected Hedef. */
  videos: ProtoVideo[];
  feedDate: string | null;
  filter: DurationFilter;
  goalId: string | null;
  page: PageKey | null;
  channelId: string | null;
};

export function protoHref(
  d: Pick<ProtoData, "variant" | "filter">,
  to: { goalId?: string; page?: PageKey; channelId?: string; filter?: DurationFilter } = {},
): string {
  const q = new URLSearchParams({ variant: d.variant });
  const sure = to.filter ?? d.filter;
  if (sure !== "20+") q.set("sure", sure);
  if (to.goalId) q.set("hedef", to.goalId);
  if (to.page) q.set("sayfa", to.page);
  if (to.channelId) q.set("kanal", to.channelId);
  return `/?${q}`;
}

export function akisVideos(d: ProtoData): ProtoVideo[] {
  return d.videos.filter((v) => !d.goalId || v.goalId === d.goalId);
}

export function akisNotice(d: ProtoData, shown: number): string | null {
  if (!d.personal) return shown ? null : "Sahip henüz Demo vitrinini doldurmadı.";
  if (!d.goals.length) return "Henüz bir Hedef yok. Bir Hedef ekle, sonra Akış'ı yenile.";
  if (!d.feedDate) return "Akış henüz hazırlanmadı. Kaynak kanal ekleyip Akış'ı yenile.";
  if (!shown) return "Bu süzgeçlerle bugünün Akış'ında video yok.";
  return null;
}

export function pageTitle(d: ProtoData): { label: string; description: string } | null {
  if (d.channelId) {
    const channel = d.channels.find((c) => c.id === d.channelId);
    return { label: channel?.title ?? "Kanal", description: "Bu kanalın videoları, en yeniden eskiye." };
  }
  return d.page ? PAGES[d.page] : null;
}

export function formatFeedDate(feedDate: string): string {
  return new Date(`${feedDate}T12:00:00`).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
}
