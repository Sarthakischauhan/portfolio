import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import data from "../public/data.json";
import { publicBlogPosts } from "./lib/publicBlogPosts";
import {
  BlogSymbol,
  GaussianSplatViewer,
  HomeBio,
  ProjectSketches,
  SdkList,
} from "./components";

const posts = [...publicBlogPosts].sort(
  (a, b) => new Date(b.date_posted) - new Date(a.date_posted)
);

function formatDate(dateStr) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getReadTime(tags = []) {
  return tags.find((t) => t.toLowerCase().includes("min read")) || "";
}

export default function Home() {
  const projects = data.projects.filter((project) => project.name !== "garmrr");

  return (
    <main className="flex min-h-[calc(100dvh-56px)] flex-col overflow-x-hidden bg-black font-geist text-white">
      {/* Pure #000 dark-void Gaussian Splat of San Francisco */}
      <section aria-label="San Francisco Skyline Gaussian Splat" className="w-full bg-black">
        <div className="mx-auto max-w-4xl">
          <GaussianSplatViewer className="h-[36dvh] min-h-[240px] max-h-[340px]" />
        </div>
      </section>

      {/* Single aligned column matching navbar width (max-w-xl) */}
      <div className="mx-auto flex w-full max-w-xl flex-col gap-10 px-8 pb-16 pt-7 sm:px-6">
        <HomeBio />

        {/* Projects (borderless Excalidraw drawings) */}
        <section aria-label="Projects" className="w-full space-y-4">
          <h2 className="text-sm font-medium text-white/55">Projects</h2>
          <ProjectSketches projects={projects} />
          <Link href="/projects/garmrr" className="group block rounded-md py-1 text-sm text-white/70 hover:text-white">
            <span className="font-medium text-white group-hover:underline">Garmrr</span>
            {" "}reviews GitHub pull requests. See how it flagged a retry bug in its own queue.
            <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
          </Link>
        </section>

        {/* SDKs (the libraries the projects are built on) */}
        <section aria-label="SDKs" className="w-full space-y-3">
          <h2 className="text-sm font-medium text-white/55">SDKs</h2>
          <SdkList sdks={data.sdks} />
        </section>

        {/* Writing (date & read time stacked on top, full width for title & description) */}
        <section aria-label="Writing" className="w-full space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-medium text-white/55">
              Writing
              <a className="ml-3 text-xs hover:text-white" href="/feed.xml" aria-label="Subscribe to writing via RSS">RSS</a>
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-0.5 text-xs text-white/50 transition-colors hover:text-white"
            >
              <span>All posts</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="divide-y divide-white/[0.06]">
            {posts.map((post) => {
              const readTime = getReadTime(post.tags);
              return (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group -mx-2.5 flex items-center gap-4 rounded-md px-2.5 py-4 transition-colors hover:bg-white/[0.035]"
                  >
                    <BlogSymbol
                      slug={post.slug}
                      className="h-8 w-8 shrink-0 text-white/60 transition-colors group-hover:text-white"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-white/40">
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <span>{formatDate(post.date_posted)}</span>
                          {readTime ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{readTime}</span>
                            </>
                          ) : null}
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/75 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                      </div>
                      <div className="text-sm font-medium leading-snug text-white/90 transition-colors group-hover:text-white">
                        {post.title}
                      </div>
                      <p className="text-xs leading-relaxed text-white/45">
                        {post.desc}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </main>
  );
}
