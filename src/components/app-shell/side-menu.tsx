import Link from "next/link";
import { Icon } from "@/components/icon";
import type { Channel } from "@/lib/db";
import { ADD_CHANNEL_HREF, ADD_GOAL_HREF, CHANNELS, GOALS, goalViewHref, primaryMenu, SETTINGS_HREF, type MenuItem } from "@/lib/menu";
import { getRequestContext } from "@/lib/request-context";
import { listChannelsForScope, listGoalsForScope } from "@/lib/tenancy";
import { ChannelList } from "./channel-list";
import { NavLink } from "./nav-link";
import { menuRow } from "./side-menu-styles";

export async function SideMenu() {
  const scope = await getRequestContext();
  if (!scope) {
    return (
      <nav aria-label="Menü" className="grid gap-1 py-2 text-sm">
        {primaryMenu(false).map((item) => (
          <MenuLink key={item.href} item={item} />
        ))}
        <hr className="my-3 border-zinc-800" />
        <p className="px-3 text-zinc-400">Video kaydetmek, not almak ve Hedeflerine göre kendi Akış&apos;ını görmek için giriş yap.</p>
        <Link href="/giris" className="mx-3 mt-3 rounded-full border border-zinc-700 px-4 py-1.5 text-center text-amber-300 hover:bg-zinc-800">
          Giriş yap
        </Link>
      </nav>
    );
  }

  const [goals, channels] = await Promise.all([listGoalsForScope(scope), listChannelsForScope(scope) as Promise<Channel[]>]);

  return (
    <nav aria-label="Menü" className="grid gap-0.5 py-2 text-sm">
      {primaryMenu(true).map((item) => (
        <MenuLink key={item.href} item={item} />
      ))}

      <hr className="my-3 border-zinc-800" />
      <SectionLink item={GOALS} />
      {goals.map((goal) => (
        <NavLink key={goal.id} href={goalViewHref(goal.id)} className={menuRow}>
          <span className="grid size-6 shrink-0 place-items-center">
            <span className="size-2 rounded-full bg-zinc-600 group-aria-[current=page]:bg-amber-400" />
          </span>
          <span className="truncate">{goal.name}</span>
        </NavLink>
      ))}
      <AddLink href={ADD_GOAL_HREF}>Hedef ekle</AddLink>

      <hr className="my-3 border-zinc-800" />
      <SectionLink item={CHANNELS} />
      <ChannelList channels={channels.map((c) => ({ id: c.id, title: c.title, thumbnailUrl: c.thumbnail_url }))} />
      <AddLink href={ADD_CHANNEL_HREF}>Kanal ekle</AddLink>

      <hr className="my-3 border-zinc-800" />
      <MenuLink item={{ href: SETTINGS_HREF, label: "Ayarlar", icon: "ayarlar" }} />
    </nav>
  );
}

function MenuLink({ item }: { item: MenuItem }) {
  return (
    <NavLink href={item.href} className={menuRow}>
      <Icon name={item.icon} className="size-6 p-0.5 group-aria-[current=page]:text-amber-400" />
      {item.label}
    </NavLink>
  );
}

function SectionLink({ item }: { item: MenuItem }) {
  return (
    <NavLink href={item.href} className="flex h-10 items-center gap-1 rounded-lg px-3 text-base font-medium hover:bg-zinc-800 aria-[current=page]:bg-zinc-800">
      {item.label}
      <Icon name="right" className="size-4 text-zinc-500" />
    </NavLink>
  );
}

function AddLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex h-10 items-center gap-4 rounded-lg px-3 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200">
      <Icon name="plus" className="size-6 p-0.5" />
      {children}
    </Link>
  );
}
