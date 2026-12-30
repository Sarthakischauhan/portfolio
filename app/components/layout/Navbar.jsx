"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import NameWave from "../home/NameWave";
import PageContainer from "./PageContainer";
import ThemeToggle from "./ThemeToggle";
import { siteName } from "@/app/lib/site";

/** The one navigation, on every page. It lines up with the page below it. */
export default function Navbar() {
  const pathname = usePathname();
  const home = pathname === "/";
  // On the home page the name is also the title
  const Name = home ? "h1" : "span";

  return (
    <PageContainer
      as="nav"
      width={home ? "wide" : "text"}
      aria-label="Main navigation"
      className="flex items-center justify-between gap-4 pt-6 text-[15px] leading-6 sm:pt-14"
    >
      <Link href="/" aria-current={home ? "page" : undefined} className="flex min-h-11 items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/D.png" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
        <Name className="font-semibold">
          <NameWave>{siteName}</NameWave>
        </Name>
      </Link>
      <div className="flex items-center gap-2">
        {/* Home already lists the writing, and the writing page doesn't link to itself */}
        {!home && pathname !== "/blog" && (
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center text-ink/65 transition-colors hover:text-ink"
          >
            Writing
          </Link>
        )}
        <ThemeToggle className="-mr-3" />
      </div>
    </PageContainer>
  );
}
