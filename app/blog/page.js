"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Search, X } from "lucide-react";
import { publicBlogPosts } from "../lib/publicBlogPosts";
import { BlogSymbol } from "../components/home/BlogSymbols";
import EssaySketchPlate from "../components/blog/EssaySketchPlate";

const ALL_POSTS = [...publicBlogPosts].sort(
  (a, b) => new Date(b.date_posted) - new Date(a.date_posted)
);

function isReadTimeTag(tag = "") {
  return tag.toLowerCase().includes("min read");
}

function getReadTime(tags = []) {
  return tags.find(isReadTimeTag) || "";
}

function getTopicTags(tags = []) {
  return tags.filter((t) => !isReadTimeTag(t));
}

function formatMonthDay(dateStr) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function getYear(dateStr) {
  return String(dateStr).slice(0, 4);
}

export default function BlogListing() {
  const [selectedTag, setSelectedTag] = useState("All");
  const [query, setQuery] = useState("");
  const [hoveredSlug, setHoveredSlug] = useState(null);

  const topicTags = useMemo(() => {
    const set = new Set();
    ALL_POSTS.forEach((p) => {
      getTopicTags(p.tags).forEach((t) => set.add(t));
    });
    return ["All", ...Array.from(set)];
  }, []);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_POSTS.filter((post) => {
      const matchesTag =
        selectedTag === "All" || getTopicTags(post.tags).includes(selectedTag);
      if (!matchesTag) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.desc.toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedTag, query]);

  const groupedByYear = useMemo(() => {
    const map = new Map();
    filteredPosts.forEach((post) => {
      const yr = getYear(post.date_posted);
      if (!map.has(yr)) map.set(yr, []);
      map.get(yr).push(post);
    });
    return Array.from(map.entries());
  }, [filteredPosts]);

  const previewPost = useMemo(() => {
    if (hoveredSlug) {
      const found = filteredPosts.find((p) => p.slug === hoveredSlug);
      if (found) return found;
    }
    return filteredPosts[0] || ALL_POSTS[0];
  }, [hoveredSlug, filteredPosts]);

  return (
    <main className="min-h-[calc(100dvh-56px)] bg-black font-geist text-white">
      <div className="mx-auto flex w-full max-w-xl flex-col gap-9 px-6 pb-24 pt-10">
        {/* Header */}
        <header className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/40 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>

          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-2xl font-medium text-white">Writing</h1>
            <span className="text-xs tabular-nums text-white/40">
              {filteredPosts.length}{" "}
              {filteredPosts.length === 1 ? "post" : "posts"}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-white/60 text-pretty">
            Notes on agent harnesses, systems engineering, and tools I&apos;ve
            built along the way.
          </p>
        </header>

        {/* Interactive Excalidraw schematic plate — updates live as you hover any post */}
        <EssaySketchPlate post={previewPost} />

        {/* Topic filter & inline search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter writing by topic"
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
          >
            {topicTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTag(tag)}
                  className={`relative pb-1 text-xs transition-colors ${
                    active
                      ? "font-medium text-white"
                      : "text-white/40 hover:text-white/80"
                  }`}
                >
                  {tag}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-white/85"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-44">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter notes..."
              aria-label="Filter notes"
              className="w-full rounded-md border border-white/10 bg-black py-1.5 pl-8 pr-7 text-xs text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Year-grouped archive */}
        {groupedByYear.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-white/45">No matching posts.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedTag("All");
                setQuery("");
              }}
              className="mt-3 text-xs text-white/75 underline underline-offset-4 transition-colors hover:text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedByYear.map(([year, yearPosts]) => (
              <section key={year} aria-label={`Posts from ${year}`} className="space-y-2">
                <h2 className="text-xs font-medium tabular-nums text-white/35">
                  {year}
                </h2>
                <ul className="divide-y divide-white/[0.06]">
                  {yearPosts.map((post) => {
                    const readTime = getReadTime(post.tags);
                    const topics = getTopicTags(post.tags);
                    return (
                      <li key={post.slug}>
                        <Link
                          href={`/blog/${post.slug}`}
                          onMouseEnter={() => setHoveredSlug(post.slug)}
                          onFocus={() => setHoveredSlug(post.slug)}
                          className="group -mx-2.5 flex items-center gap-4 rounded-md px-2.5 py-4 transition-colors hover:bg-white/[0.035]"
                        >
                          <BlogSymbol
                            slug={post.slug}
                            className="h-8 w-8 shrink-0 text-white/60 transition-colors group-hover:text-white"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs text-white/40">
                              <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                                <span>{formatMonthDay(post.date_posted)}</span>
                                {readTime ? (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{readTime}</span>
                                  </>
                                ) : null}
                                {topics.length > 0 ? (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-white/35">
                                      {topics.join(", ")}
                                    </span>
                                  </>
                                ) : null}
                              </div>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/75 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                            </div>
                            <div className="text-sm font-medium leading-snug text-white/90 transition-colors group-hover:text-white">
                              {post.title}
                            </div>
                            <p className="text-xs leading-relaxed text-white/45 text-pretty">
                              {post.desc}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
