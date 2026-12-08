import React from "react";
import Image from "next/image";
import Link from "next/link";
import { siteName } from "@/app/lib/site";

function formatMonthYear(dateStr) {
  if (!dateStr) return "";
  const iso = dateStr.length === 10 ? `${dateStr}T00:00:00Z` : dateStr;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function BlogHeader({ children, date }) {
  const childrenArray = React.Children.toArray(children);

  const title = childrenArray.find(
    (child) => React.isValidElement(child) && child.type === "h1"
  );

  const formattedDate = formatMonthYear(date);

  return (
    <header className="not-prose mt-10 border-b border-white/[0.08] pb-5 text-left font-geist sm:pb-6">
      {title ? (
        <h1 className="m-0 text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:max-w-md sm:text-[42px] sm:leading-[1.1] sm:text-balance">
          {title.props.children}
        </h1>
      ) : null}

      <div className="mt-3.5 flex items-center gap-2 text-[13px] text-white/50 sm:mt-4">
        <Image
          src="/D.png"
          alt={siteName}
          width={20}
          height={20}
          priority
          className="h-5 w-5 shrink-0 rounded-full object-cover ring-1 ring-white/15"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          {formattedDate ? (
            <time dateTime={date} className="tabular-nums">
              {formattedDate}
            </time>
          ) : null}
          {formattedDate ? (
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
          ) : null}
          <Link
            href="/"
            className="transition-colors hover:text-white/85"
          >
            {siteName}
          </Link>
        </div>
      </div>
    </header>
  );
}
