"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

/** Marks itself `aria-current="page"` on its page; `?hedef=` tells a Hedef's view apart from the Akış. */
export function NavLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const target = new URL(href, "https://hypertube.local");
  const active = target.pathname === pathname && target.searchParams.get("hedef") === searchParams.get("hedef");

  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={className}>
      {children}
    </Link>
  );
}
