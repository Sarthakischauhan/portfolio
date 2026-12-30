"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { siteName } from "@/app/lib/site";

export default function Navbar() {
  const pathname = usePathname();
  // The home page opens with its own introduction
  if (pathname === "/") return null;

  return (
    <nav aria-label="Main navigation" className="pb-3 pt-7">
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-4 px-6">
        <Link href="/" className="group flex items-center gap-2.5 py-1.5 font-semibold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/D.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-full transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-110"
          />
          {siteName}
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/blog"
            aria-current={pathname === "/blog" ? "page" : undefined}
            className="py-1.5 text-ink/65 transition-colors hover:text-ink aria-[current=page]:text-ink"
          >
            Writing
          </Link>
          <ThemeToggle className="-mr-3" />
        </div>
      </div>
    </nav>
  );
}
