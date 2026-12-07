"use client";

import Link from "next/link";
import { siteName } from "@/app/lib/site";

const SOCIAL_LINKS = [
  { label: "github", href: "https://github.com/Sarthakischauhan", external: true },
  { label: "x", href: "https://x.com/sarchauhann", external: true },
  { label: "linkedin", href: "https://www.linkedin.com/in/sarthakchauhan01/", external: true },
  { label: "resume", href: "/Resume.pdf", external: false },
  { label: "mail", href: "mailto:sarthakchauhann@gmail.com", external: false },
];

function BrandMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-6 w-6"
    >
      {/* Minimal geometric SC monogram: clean S stroke framed inside open C arc */}
      <path d="M18.5 6.8A8.5 8.5 0 1 0 18.5 17.2" strokeOpacity="0.45" />
      <path d="M14.2 8.7c-.7-.8-1.8-1.2-3-1.2-1.8 0-3 .9-3 2.2 0 1.4 1.2 1.9 3.1 2.3 2 .4 3.2 1 3.2 2.4 0 1.5-1.3 2.5-3.3 2.5-1.4 0-2.6-.5-3.4-1.4" />
    </svg>
  );
}

export default function Navbar() {
  return (
    <nav
      aria-label="Main navigation"
      className="pt-7 pb-3 font-geist select-none"
    >
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          aria-label={siteName}
          title={siteName}
          className="inline-flex shrink-0 items-center text-white/90 transition-colors hover:text-white"
        >
          <BrandMark />
        </Link>

        <div className="flex flex-wrap items-center justify-end gap-x-3.5 gap-y-1 text-xs text-white/45 sm:gap-x-4">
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
