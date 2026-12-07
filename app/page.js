import data from "../public/data.json";
import { publicBlogPosts } from "./lib/publicBlogPosts";
import { GaussianSplatViewer, PortfolioTabs } from "./components";

const posts = [...publicBlogPosts].sort(
  (a, b) => new Date(b.date_posted) - new Date(a.date_posted)
);

export default function Home() {
  const projects = data.projects.slice(0, 3);

  return (
    <main className="flex min-h-[calc(100dvh-56px)] flex-col justify-center overflow-x-hidden bg-black font-geist text-white">
      {/* Pure #000 dark-void Gaussian Splatting + SLAM visual */}
      <section aria-label="San Francisco Gaussian Splatting" className="w-full bg-black">
        <div className="mx-auto max-w-4xl">
          <GaussianSplatViewer className="h-[38dvh] min-h-[240px] max-h-[380px]" />
        </div>
      </section>

      {/* Centered one-page portfolio with single-font Geist and clean tab navigation */}
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-8 px-6 pb-8 pt-2">
        <header className="max-w-xl text-center">
          <p className="text-sm leading-relaxed text-white/75 text-pretty sm:text-[15px]">
            Software engineer at Tesla working on web interfaces, agents, and
            microservices. Previously built full-stack apps, studied CS at SJSU,
            and tried my hand at powerlifting. Always up for good coffee,
            talking agents, and music.
          </p>
        </header>

        <PortfolioTabs projects={projects} posts={posts} />
      </div>
    </main>
  );
}
