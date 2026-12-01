import type { IconName } from "@/components/icon";

export type MenuItem = { href: string; label: string; icon: IconName };

const AKIS: MenuItem = { href: "/", label: "Akış", icon: "akis" };

const LIBRARY: MenuItem[] = [
  { href: "/kesfet", label: "Keşfet", icon: "kesfet" },
  { href: "/kutuphane", label: "Kütüphane", icon: "kutuphane" },
  { href: "/gecmis", label: "Geçmiş", icon: "gecmis" },
];

export const GOALS: MenuItem = { href: "/hedefler", label: "Hedefler", icon: "hedefler" };
export const CHANNELS: MenuItem = { href: "/kanallar", label: "Kanallar", icon: "kanallar" };

export const SETTINGS_HREF = "/ayarlar";
export const ADD_GOAL_HREF = "/ayarlar/hedefler-kanallar#hedef";
export const ADD_CHANNEL_HREF = "/ayarlar/hedefler-kanallar#kanal";

/** Visitors only get the Akış, where they see the Demo vitrini (ADR-0008). */
export function primaryMenu(signedIn: boolean): MenuItem[] {
  return signedIn ? [AKIS, ...LIBRARY] : [AKIS];
}

export function railMenu(signedIn: boolean): MenuItem[] {
  return signedIn ? [...primaryMenu(true), GOALS, CHANNELS] : [AKIS];
}

export function goalViewHref(goalId: string): string {
  return `/?hedef=${encodeURIComponent(goalId)}`;
}

export function channelHref(channelId: string): string {
  return `/kanallar/${encodeURIComponent(channelId)}`;
}
