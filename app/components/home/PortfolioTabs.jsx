"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BlogSymbol } from "./BlogSymbols";
import ProjectSketches from "./ProjectSketches";

function getReadTime(tags = []) {
  return tags.find((t) => t.toLowerCase().includes("min read")) || "read";
}

export default function PortfolioTabs({ projects = [], posts = [] }) {
  const [activeTab, setActiveTab] = useState("projects");

  return (
    <section aria-label="Projects and Writing" className="w-full min-w-0 space-y-5 font-geist">
      {/* Clean single-line tab navigation */}
      <div
        role="tablist"
        aria-label="Portfolio sections"
        className="flex items-center justify-center gap-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "projects"}
          onClick={() => setActiveTab("projects")}
          className={`relative pb-1.5 text-sm transition-colors ${
            activeTab === "projects"
              ? "font-medium text-white"
              : "text-white/40 hover:text-white/75"
          }`}
        >
          Projects
          {activeTab === "projects" ? (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[1.5px] bg-white/85"
            />
          ) : null}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "writing"}
          onClick={() => setActiveTab("writing")}
          className={`relative pb-1.5 text-sm transition-colors ${
            activeTab === "writing"
              ? "font-medium text-white"
              : "text-white/40 hover:text-white/75"
          }`}
        >
          Writing
          {activeTab === "writing" ? (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[1.5px] bg-white/85"
            />
          ) : null}
        </button>

        <Link
          href="/blog"
          className="inline-flex items-center gap-0.5 pb-1.5 text-sm text-white/35 transition-colors hover:text-white"
        >
          <span>All posts</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Active panel */}
      {activeTab === "projects" ? (
        <div role="tabpanel" aria-label="Projects" className="w-full min-w-0">
          <ProjectSketches projects={projects} />
        </div>
      ) : (
        <div role="tabpanel" aria-label="Writing" className="w-full min-w-0">
          <div className="no-scrollbar flex w-full snap-x snap-mandatory gap-3.5 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex w-[74%] shrink-0 snap-center flex-col items-center justify-between gap-3 rounded-md border border-white/[0.06] bg-white/[0.015] px-4 py-5 text-center transition-all duration-200 hover:border-white/20 hover:bg-white/[0.035] sm:w-auto sm:shrink"
              >
                <BlogSymbol
                  slug={post.slug}
                  className="h-12 w-12 text-white/60 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:text-white"
                />
                <span className="line-clamp-2 text-sm font-medium leading-snug text-white/85 transition-colors group-hover:text-white">
                  {post.title}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-white/40 transition-colors group-hover:text-white/75">
                  <span>{getReadTime(post.tags)}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Subtle swipe cue only on mobile */}
      <p className="text-center text-xs text-white/25 sm:hidden">
        swipe to browse
      </p>
    </section>
  );
}
