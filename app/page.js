import Link from "next/link";
import { ArrowUpRight, Code2, Terminal } from "lucide-react";
import data from "../public/data.json";
import { publicBlogPosts } from "./lib/publicBlogPosts";
import {
  BlogSymbol,
  Clock,
  CopyInstall,
  HoverList,
  PageContainer,
  ProjectCard,
  Section,
  StatusDog,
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
    <PageContainer width="wide" className="text-[15px] leading-6">
      <header className="space-y-4">
        <p className="max-w-[32rem] text-pretty text-ink/75">
          Software engineer building voice AI agents at{" "}
          <a href="https://www.tesla.com" {...newTab} className="ink-link text-ink">
            Tesla
          </a>{" "}
          and open-source tools for developers.
        </p>
        <p className="max-w-[32rem] text-pretty text-ink/75">
          I also make Osmo, Somnia and Symphony, three apps built on one agent runtime I wrote in
          Python. Have a hard problem? Email me.
        </p>
        {/* The links are 44px tall to tap, so pull in the space that adds */}
        <div className="!-mb-2.5 !mt-1.5 flex flex-wrap gap-x-5">
          <a href="/Resume.pdf" {...newTab} className={contactLink}>
            Résumé
          </a>
          <a href="mailto:sarthakchauhann@gmail.com" className={contactLink}>
            Email
          </a>
          {profiles.map(({ label, href }) => (
            <a key={label} href={href} {...newTab} className={contactLink}>
              {label}
            </a>
          ))}
        </div>
      </header>

      <Section id="projects" title="Projects">
        <div className="space-y-12 sm:space-y-16">
          {data.projects.slice(0, 3).map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      </Section>

      <div className="grid lg:grid-cols-[3fr_2fr] lg:gap-x-16">
        <Section
          id="writing"
          title="Writing"
          action={
            <Link href="/blog" className="group/link -my-2 inline-flex items-center gap-1.5 py-2 text-ink/65 transition-colors hover:text-ink">
              All posts
              <ArrowUpRight aria-hidden="true" className="nudge h-3.5 w-3.5" />
            </Link>
          }
        >
          <HoverList>
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`} className="group flex h-full min-h-14 items-center gap-3 py-3">
                  <BlogSymbol slug={post.slug} className="h-7 w-7 shrink-0 text-ink/75 transition-colors group-hover:text-ink" />
                  <span className="min-w-0 flex-1">{post.title}</span>
                  <time dateTime={post.date_posted} className="shrink-0 whitespace-nowrap tabular-nums text-ink/65">
                    {formatDate(post.date_posted)}
                  </time>
                </Link>
              </li>
            ))}
          </HoverList>
        </Section>

        <Section id="tools" title="Developer tools">
          <HoverList>
            {data.sdks.map((sdk) => {
              const Icon = toolIcons[sdk.name] || Code2;
              return (
                <li key={sdk.name} className="flex items-center gap-1">
                  <Link
                    href={sdk.href}
                    {...(sdk.href.startsWith("http") ? newTab : {})}
                    className="group flex h-full min-h-14 min-w-0 flex-1 items-center gap-3 py-3"
                  >
                    <span className="grid w-7 shrink-0 place-items-center text-ink/75">
                      <Icon aria-hidden="true" strokeWidth={1.5} className="h-5 w-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span>{sdk.title}</span>
                      <span className="text-ink/65">{sdk.tagline}</span>
                      <code className="truncate font-mono text-xs leading-6 text-ink/65">{sdk.install}</code>
                    </span>
                  </Link>
                  <CopyInstall command={sdk.install} />
                </li>
              );
            })}
          </HoverList>
        </Section>
      </div>

      <footer className="mt-16 flex items-center justify-between gap-4 sm:mt-20">
        <StatusDog />
        <p className="shrink-0 whitespace-nowrap text-ink/65 max-[359px]:hidden">
          <span className="max-sm:sr-only">Bay Area, </span>
          <Clock />
        </p>
      </footer>
    </PageContainer>
  );
}
