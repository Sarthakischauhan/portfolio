import Link from "next/link";
import { ArrowUpRight, Code2, Github, Linkedin, Mail, Terminal } from "lucide-react";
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
  .slice(0, 3);

const toolIcons = { "chat-sdk": Code2, "symphony-harness": Terminal };

function XLogo(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const profiles = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sarthakchauhan01/", Icon: Linkedin },
  { label: "GitHub", href: "https://github.com/Sarthakischauhan", Icon: Github },
  { label: "X", href: "https://x.com/sarchauhann", Icon: XLogo },
];

const newTab = { target: "_blank", rel: "noopener noreferrer" };

function formatDate(dateStr) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function TeslaMark() {
  return (
    <svg viewBox="0 0 24 24" fill="#e31937" aria-hidden="true" className="mr-1 inline-block h-[0.95em] w-[0.95em] align-[-0.1em]">
      <path d="M12 5.4 14.6 4c3.1.1 5.6.6 8 1.7-.7 1-2 1.5-2 1.5-.4-1.3-2.5-1.7-5.3-1.7L12 23 8.7 5.5C5.9 5.5 3.8 5.9 3.4 7.2c0 0-1.3-.5-2-1.5C3.8 4.6 6.3 4.1 9.4 4L12 5.4ZM12 2.9c3.3 0 7 .5 10.8 2.1.5-.9.6-1.3.6-1.3C19.3 2 15.4 1.5 12 1.5S4.7 2 .6 3.7c0 0 .2.5.6 1.3C5 3.4 8.7 2.9 12 2.9Z" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl px-6 pb-16 pt-10 text-[15px] leading-6 sm:pt-20">
      <header>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/D.png" alt="" width={44} height={44} className="h-11 w-11 rounded-full" />
          <div className="min-w-0 flex-1">
            <h1 className="font-semibold">
              <NameWave>{siteName}</NameWave>
            </h1>
            <p className="text-ink/65">Software Engineer</p>
          </div>
          <div className="shrink-0 text-right">
            <p>Bay Area, CA</p>
            <p className="text-ink/65">
              <Clock />
            </p>
          </div>
          <ThemeToggle className="-mr-3" />
        </div>

        <p className="mb-3 mt-7 max-w-[30rem] text-ink/75">
          I build voice AI agents at{" "}
          <a href="https://www.tesla.com" {...newTab} className="ink-link whitespace-nowrap font-semibold text-ink">
            <TeslaMark />
            Tesla
          </a>
          . I also build open-source tools for developers and write about how AI works.
        </p>
        <StatusDog />

        <div className="mt-6 flex items-center gap-2">
          <a
            href="/Resume.pdf"
            {...newTab}
            className="inline-flex h-11 items-center rounded-full bg-ink px-5 font-semibold text-paper transition hover:bg-ink/85 active:scale-[0.97]"
          >
            Résumé
          </a>
          <a
            href="mailto:sarthakchauhann@gmail.com"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-5 font-semibold transition hover:border-ink/40 active:scale-[0.97]"
          >
            <Mail aria-hidden="true" className="h-4 w-4" />
            Email
          </a>
          <div className="ml-auto flex sm:ml-2">
            {profiles.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                {...newTab}
                aria-label={label}
                title={label}
                className="grid h-11 w-9 place-items-center text-ink/65 transition-colors hover:text-ink sm:w-11"
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </header>

      <section aria-labelledby="projects" className="mt-12">
        <h2 id="projects" className="mb-4 font-semibold">
          Projects
        </h2>
        <div className="space-y-10">
          {data.projects.slice(0, 3).map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      </section>

      <section aria-labelledby="writing" className="mt-14">
        <div className="mb-2 flex items-center justify-between">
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

      <section aria-labelledby="tools" className="mt-14">
        <h2 id="tools" className="mb-2 font-semibold">
          Developer tools
        </h2>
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
                  <Icon aria-hidden="true" strokeWidth={1.5} className="h-5 w-5 shrink-0 text-ink/75" />
                  <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:justify-between">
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

    </main>
  );
}
