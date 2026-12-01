import Link from "next/link";
import { Icon } from "@/components/icon";
import { getUser } from "@/lib/request-context";
import { railMenu } from "@/lib/menu";
import { NavLink } from "./nav-link";

const railItem = "group flex flex-col items-center gap-1 rounded-lg py-3 text-[10px] hover:bg-zinc-800";

export async function MenuRail() {
  const signedIn = (await getUser()) !== null;
  return (
    <nav aria-label="Menü" className="grid gap-1 p-1">
      {railMenu(signedIn).map((item) => (
        <NavLink key={item.href} href={item.href} className={`${railItem} text-zinc-400 aria-[current=page]:text-zinc-100`}>
          <Icon name={item.icon} className="size-5 group-aria-[current=page]:text-amber-400" />
          {item.label}
        </NavLink>
      ))}
      {!signedIn && (
        <Link href="/giris" className={`${railItem} text-amber-300`}>
          <Icon name="plus" />
          Giriş yap
        </Link>
      )}
    </nav>
  );
}
