"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteName } from "@/app/lib/site";

const SOCIAL_LINKS = [
  { label: "github", href: "https://github.com/Sarthakischauhan", external: true },
  { label: "x", href: "https://x.com/sarchauhann", external: true },
  { label: "linkedin", href: "https://www.linkedin.com/in/sarthakchauhan01/", external: true },
  { label: "resume", href: "/Resume.pdf", external: false },
  { label: "mail", href: "mailto:sarthakchauhann@gmail.com", external: false },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="pt-7 pb-3 font-geist select-none"
    >
      <div className="mx-auto flex w-full max-w-xl items-baseline justify-between gap-4 px-6">
        <Link
          href="/"
          className={`shrink-0 text-sm font-medium tracking-tight transition-colors ${
            pathname === "/" ? "text-white" : "text-white/85 hover:text-white"
          }`}
        >
          {siteName}
        </Link>

        <div className="flex flex-wrap items-baseline justify-end gap-x-3.5 gap-y-1 text-xs text-white/45 sm:gap-x-4">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              {...(item.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="transition-colors duration-150 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
