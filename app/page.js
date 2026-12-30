import Link from "next/link";
import { ArrowUpRight, Code2, Terminal } from "lucide-react";
import data from "../public/data.json";
import { publicBlogPosts } from "./lib/publicBlogPosts";
import { siteName } from "./lib/site";
import {
  BlogSymbol,
  Clock,
  CopyInstall,
  HoverList,
  NameWave,
  ProjectCard,
  StatusDog,
  ThemeToggle,
} from "./components";

const posts = [...publicBlogPosts]
  .sort((a, b) => new Date(b.date_posted) - new Date(a.date_posted))
  .slice(0, 4);

const toolIcons = { "chat-sdk": Code2, "symphony-harness": Terminal };

const profiles = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sarthakchauhan01/" },
  { label: "GitHub", href: "https://github.com/Sarthakischauhan" },
  { label: "X", href: "https://x.com/sarchauhann" },
];

const contactLink =
  "inline-flex min-h-11 min-w-6 items-center underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink";

const newTab = { target: "_blank", rel: "noopener noreferrer" };

function formatDate(dateStr) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function Home() {

  return (
    <main className="page mx-auto px-6 pb-12 pt-8 text-[15px] leading-6 sm:px-0 sm:pt-20">
      <header>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/D.png" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
          <h1 className="flex-1 font-semibold">
            <NameWave>{siteName}</NameWave>
          </h1>
          <ThemeToggle className="-mr-3" />
        </div>

        <p className="mt-5 max-w-[32rem] text-pretty text-ink/75">
          Software engineer building voice AI agents at{" "}
          <a href="https://www.tesla.com" {...newTab} className="ink-link text-ink">
            Tesla
          </a>{" "}
          and open-source tools for developers.
        </p>
        <p className="mt-3 max-w-[32rem] text-pretty text-ink/75">
          I also make Osmo, Somnia and Symphony, three apps built on one agent runtime I wrote in
          Python. Have a hard problem? Email me.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-5">
          <a
            href="/Resume.pdf"
            {...newTab}
            className={contactLink}
          >
            Résumé
          </a>
          <a
            href="mailto:sarthakchauhann@gmail.com"
            className={contactLink}
          >
            Email
          </a>
          {profiles.map(({ label, href }) => (
            <a key={label} href={href} {...newTab} className={contactLink}>
              {label}
            </a>
          ))}
        </div>
      </header>

      <section aria-labelledby="projects" className="mt-12">
        <h2 id="projects" className="mb-4 font-semibold">
          Projects
        </h2>
        <div className="space-y-12 sm:space-y-16">
          {data.projects.slice(0, 3).map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      </section>

      <div className="mt-14 grid gap-14 sm:mt-20 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <section aria-labelledby="writing">
          <div className="mb-2 flex min-h-8 items-center justify-between">
            <h2 id="writing" className="font-semibold">
              Writing
            </h2>
            <Link href="/blog" className="group/link inline-flex items-center gap-1.5 py-1 text-ink/65 transition-colors hover:text-ink">
              All posts
              <ArrowUpRight aria-hidden="true" className="nudge h-3.5 w-3.5" />
            </Link>
          </div>
          <HoverList>
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`} className="group flex min-h-14 items-center gap-3 py-3">
                  <BlogSymbol slug={post.slug} className="h-7 w-7 shrink-0 text-ink/75 transition-colors group-hover:text-ink" />
                  <span className="min-w-0 flex-1">{post.title}</span>
                  <time dateTime={post.date_posted} className="shrink-0 whitespace-nowrap tabular-nums text-ink/65">
                    {formatDate(post.date_posted)}
                  </time>
                </Link>
              </li>
            ))}
          </HoverList>
        </section>

        <section aria-labelledby="tools">
          <div className="mb-2 flex min-h-8 items-center">
            <h2 id="tools" className="font-semibold">
              Developer tools
            </h2>
          </div>
          <HoverList>
            {data.sdks.map((sdk) => {
              const Icon = toolIcons[sdk.name] || Code2;
              return (
                <li key={sdk.name} className="flex items-center gap-1">
                  <Link
                    href={sdk.href}
                    {...(sdk.href.startsWith("http") ? newTab : {})}
                    className="group flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2"
                  >
                    <span className="grid w-7 shrink-0 place-items-center text-ink/75">
                      <Icon aria-hidden="true" strokeWidth={1.5} className="h-5 w-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col sm:max-lg:flex-row sm:max-lg:justify-between">
                      <span>{sdk.title}</span>
                      <span className="text-ink/65">{sdk.tagline}</span>
                    </span>
                  </Link>
                  <CopyInstall command={sdk.install} />
                </li>
              );
            })}
          </HoverList>
        </section>
      </div>

      <footer className="mt-14 flex items-center justify-between gap-4 sm:mt-20">
        <StatusDog />
        <p className="shrink-0 whitespace-nowrap text-ink/65 max-[359px]:hidden">
          <span className="max-sm:sr-only">Bay Area, </span>
          <Clock />
        </p>
      </footer>
    </main>
  );
}
