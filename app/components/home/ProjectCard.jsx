"use client";

import { useRef } from "react";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import OsmoDemo from "./OsmoDemo";

const MEDIA = {
  osmo: {
    backdrop: "/home/lake.png",
    src: "/blog/osmo.webp",
    width: 1600,
    height: 1000,
    alt: "Osmo answering a question about voice latency, with the talk orb below the thread",
    demo: OsmoDemo,
  },
  somnia: {
    backdrop: "/home/desert.png",
    src: "/blog/somnia.webp",
    width: 960,
    height: 540,
    alt: "Somnia’s session handoffs page, listing saved checkpoints for three branches",
    inset: "left-[8%] top-[14%] w-[84%]",
  },
  symphony: {
    backdrop: "/home/forest.png",
    src: "/home/symphony.webp",
    width: 1363,
    height: 936,
    alt: "A Symphony session that edits a file, runs the tests and explains the fix",
    inset: "left-[12%] top-[11%] w-[76%]",
  },
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ProjectCard({ project, eager = false }) {
  const { backdrop, demo: Demo, inset, ...image } = MEDIA[project.name];
  const source = useRef(null);
  const dialog = useRef(null);
  const full = useRef(null);
  const closing = useRef(false);

  // Grow the capture out of the card, and shrink it back on close
  const fly = (reverse) => {
    const from = source.current.getBoundingClientRect();
    const to = full.current.getBoundingClientRect();
    if (reducedMotion() || !to.width) return Promise.resolve();
    const frames = [
      {
        transformOrigin: "0 0",
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
        opacity: Demo ? 0 : 1,
      },
      { transformOrigin: "0 0", transform: "none", opacity: 1 },
    ];
    return full.current
      .animate(reverse ? frames.reverse() : frames, { duration: reverse ? 240 : 380, easing: EASE, fill: reverse ? "forwards" : "none" })
      .finished.catch(() => {});
  };

  const open = async () => {
    dialog.current.showModal();
    try {
      await full.current.decode();
    } catch {
      // Still loading or failed: the dialog is open either way
    }
    if (!closing.current) fly(false);
  };

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    dialog.current.dataset.closing = "true";
    await fly(true);
    dialog.current.close();
    delete dialog.current.dataset.closing;
    full.current.getAnimations().forEach((a) => a.cancel());
    closing.current = false;
  };

  const expandIcon = (
    <span className="grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/25 transition duration-200 group-hover/expand:bg-black/80">
      <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
    </span>
  );

  return (
    <article>
      <div
        className="backdrop relative aspect-[3/2] overflow-hidden rounded-xl"
        style={{ backgroundImage: `url(${backdrop})` }}
      >
        {Demo ? (
          <>
            <div ref={source} className="absolute inset-x-[17%] inset-y-[11%]">
              <Demo />
            </div>
            <button
              type="button"
              onClick={open}
              aria-label={`Expand the ${project.title} screenshot`}
              className="group/expand absolute bottom-0 right-0 grid h-11 w-11 place-items-center active:scale-95"
            >
              {expandIcon}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={open}
            aria-label={`Expand the ${project.title} screenshot`}
            className="capture group/expand absolute inset-0 cursor-zoom-in"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={source}
              {...image}
              loading={eager ? "eager" : "lazy"}
              className={`absolute rounded-lg ${inset}`}
            />
            <span className="absolute bottom-2 right-2">{expandIcon}</span>
          </button>
        )}
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-x-3">
        <a
          href={project.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link inline-flex items-center gap-1.5 font-semibold"
        >
          {project.title}
          <ArrowUpRight aria-hidden="true" className="nudge h-3.5 w-3.5 text-ink/50" />
        </a>
        <span className="text-ink/65">{project.tagline}</span>
      </p>

      <dialog
        ref={dialog}
        aria-label={`${project.title} screenshot`}
        className="lightbox"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={close}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={full} {...image} loading="lazy" />
        <button type="button" className="sr-only focus-visible:not-sr-only">
          Close
        </button>
      </dialog>
    </article>
  );
}
