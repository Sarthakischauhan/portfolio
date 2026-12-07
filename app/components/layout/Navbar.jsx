"use client";

import Link from "next/link";
import { siteName } from "@/app/lib/site";

function GithubLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[17px] w-[17px]">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedInLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[17px] w-[17px]">
      <path d="M20.45 2H3.55A1.55 1.55 0 0 0 2 3.55v16.9A1.55 1.55 0 0 0 3.55 22h16.9A1.55 1.55 0 0 0 22 20.45V3.55A1.55 1.55 0 0 0 20.45 2ZM8.09 18.9H5.13V9.63h2.96v9.27ZM6.61 8.37a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44ZM18.9 18.9h-2.96v-4.51c0-1.08-.02-2.46-1.5-2.46-1.5 0-1.73 1.17-1.73 2.38v4.59H9.75V9.63h2.84v1.27h.04c.4-.75 1.36-1.54 2.8-1.54 3 0 3.55 1.97 3.55 4.54v5Z" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[15px] w-[15px]">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function MailLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[17px] w-[17px]">
      <path d="M3.75 4.5h16.5A2.25 2.25 0 0 1 22.5 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25H3.75a2.25 2.25 0 0 1-2.25-2.25V6.75A2.25 2.25 0 0 1 3.75 4.5Zm0 2.06v.37l8.25 5.16 8.25-5.16v-.37a.75.75 0 0 0-.75-.75H4.5a.75.75 0 0 0-.75.75Zm16.5 2.14-7.85 4.91a.75.75 0 0 1-.8 0L3.75 8.7v8.55c0 .41.34.75.75.75h15c.41 0 .75-.34.75-.75V8.7Z" />
    </svg>
  );
}

export default function Navbar() {
  const iconClass = "text-white/50 transition-colors duration-150 hover:text-white";

  return (
    <nav
      aria-label="Main navigation"
      className="pt-7 pb-3 font-geist select-none"
    >
      <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          className="shrink-0 text-lg font-medium tracking-tight text-white/95 transition-colors hover:text-white sm:text-xl"
        >
          {siteName}
        </Link>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com/Sarthakischauhan"
            target="_blank"
            rel="noopener noreferrer"
            className={iconClass}
            aria-label="GitHub"
            title="GitHub"
          >
            <GithubLogo />
          </a>
          <a
            href="https://www.linkedin.com/in/sarthakchauhan01/"
            target="_blank"
            rel="noopener noreferrer"
            className={iconClass}
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <LinkedInLogo />
          </a>
          <a
            href="https://x.com/sarchauhann"
            target="_blank"
            rel="noopener noreferrer"
            className={iconClass}
            aria-label="X"
            title="X"
          >
            <XLogo />
          </a>
          <a
            href="mailto:sarthakchauhann@gmail.com"
            className={iconClass}
            aria-label="Email"
            title="Email"
          >
            <MailLogo />
          </a>
          <a
            href="/Resume.pdf"
            className="text-xs font-medium tracking-tight text-white/50 transition-colors duration-150 hover:text-white"
            aria-label="Resume"
            title="Resume"
          >
            CV
          </a>
        </div>
      </div>
    </nav>
  );
}
