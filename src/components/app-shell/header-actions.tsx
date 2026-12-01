import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { getUser } from "@/lib/request-context";
import { SETTINGS_HREF } from "@/lib/menu";

export async function HeaderActions() {
  const user = await getUser();
  if (!user) {
    return (
      <Link href="/giris" className="ml-auto rounded-full border border-zinc-700 px-4 py-1.5 text-sm text-amber-300 hover:bg-zinc-800">
        Giriş yap
      </Link>
    );
  }

  const meta = user.user_metadata as { full_name?: string; avatar_url?: string };
  return (
    <>
      <form action="/ara" className="mx-auto flex min-w-0 flex-1 sm:max-w-xl">
        <input
          type="search"
          name="q"
          placeholder="Ara"
          aria-label="YouTube'da ara"
          className="min-w-0 flex-1 rounded-full border border-zinc-700 bg-zinc-950 px-4 py-1.5 text-sm placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none sm:rounded-r-none"
        />
        <button type="submit" aria-label="Ara" className="hidden rounded-r-full border border-l-0 border-zinc-700 bg-zinc-800 px-4 hover:bg-zinc-700 sm:block">
          <Icon name="search" className="size-4" />
        </button>
      </form>
      <Link href={SETTINGS_HREF} aria-label="Ayarlar" className="shrink-0 rounded-full">
        <Avatar src={meta.avatar_url ?? null} name={meta.full_name ?? user.email ?? "Kullanıcı"} className="size-8" />
      </Link>
    </>
  );
}
