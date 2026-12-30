"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import AppDemo from "./AppDemo";
import useStage from "./useStage";

// Recordings of each app running, with a light and a dark version of the same length
const DEMOS = {
  osmo: "Osmo answering a question about what slows down a spoken reply",
  symphony: "Symphony working on a task in the terminal",
  somnia: "Somnia’s dashboard of memories saved by coding agents",
};

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const newTab = { target: "_blank", rel: "noopener noreferrer" };

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Both versions are in the page, but a hidden lazy image is never downloaded. */
function Scene({ name }) {
  return ["light", "dark"].map((theme) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={theme}
      src={`/home/scenes/${name}-${theme}.webp`}
      alt=""
      width={1200}
      height={750}
      loading="lazy"
      className={`absolute inset-0 h-full w-full object-cover ${theme === "light" ? "dark:hidden" : "hidden dark:block"}`}
    />
  ));
}

function TitleBar({ title }) {
  return (
    <span className="mac-bar" aria-hidden="true">
      <span className="mac-lights">
        <i />
        <i />
        <i />
      </span>
      <span>{title}</span>
    </span>
  );
}

export default function ProjectCard({ project }) {
  const scene = useRef(null);
  const card = useRef(null);
  const dialog = useRef(null);
  const full = useRef(null);
  const closing = useRef(false);
  const clock = useRef(0);
  const [still, setStill] = useState(true);
  const [expanded, setExpanded] = useState(false);

  // The next visit starts from the beginning
  const rewind = useCallback(() => {
    clock.current = 0;
  }, []);
  const { near, onStage } = useStage(scene, { onLeave: rewind });

  useEffect(() => setStill(prefersStill()), []);

  const demo = { name: project.name, alt: DEMOS[project.name], clock };

  // Grow the full capture out of the card, and shrink it back on close
  const fly = (reverse) => {
    const from = card.current.getBoundingClientRect();
    const to = full.current.getBoundingClientRect();
    if (prefersStill() || !to.width) {
      return Promise.resolve();
    }
    const frames = [
      {
        transformOrigin: "0 0",
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
      },
      { transformOrigin: "0 0", transform: "none" },
    ];
    return full.current
      .animate(frames, {
        duration: reverse ? 240 : 380,
        easing: EASE,
        direction: reverse ? "reverse" : "normal",
        fill: reverse ? "forwards" : "none",
      })
      .finished.catch(() => {});
  };

  const open = async () => {
    dialog.current.showModal();
    setExpanded(true);
    const visible = [...full.current.querySelectorAll("img")].find((img) => img.offsetWidth);
    try {
      await visible?.decode();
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
    setExpanded(false);
    delete dialog.current.dataset.closing;
    full.current.getAnimations().forEach((a) => a.cancel());
    closing.current = false;
  };

  return (
    <article>
      <button
        type="button"
        ref={scene}
        onClick={open}
        aria-label={`Expand the ${project.title} demo`}
        className="capture relative flex aspect-[4/3] w-full sm:aspect-[16/10] cursor-zoom-in items-center justify-center overflow-hidden rounded-xl"
      >
        <Scene name={project.name} />
        <span ref={card} className="mac-window w-[92%] sm:w-[84%]">
          <TitleBar title={project.title} />
          <AppDemo {...demo} near={near} playing={onStage && !still && !expanded} />
        </span>
      </button>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-semibold">
          <a href={project.href} {...newTab} className="group/link inline-flex items-center gap-1.5">
            {project.title}
            <ArrowUpRight aria-hidden="true" className="nudge h-3.5 w-3.5 text-ink/50" />
          </a>
        </h3>
        <a
          href={project.github}
          {...newTab}
          aria-label={`${project.title} code on GitHub`}
          className="-my-2 py-2 text-ink/65 transition-colors hover:text-ink"
        >
          Code
        </a>
      </div>
      <p className="mt-1 max-w-[36rem] text-pretty text-ink/65">{project.desc}</p>

      <dialog
        ref={dialog}
        aria-label={`${project.title} demo`}
        className="lightbox"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={close}
      >
        <div ref={full} className="mac-window lightbox-frame">
          <TitleBar title={project.title} />
          <div className="lightbox-pan">
            <AppDemo {...demo} playing={expanded} />
          </div>
        </div>
        <button type="button" className="sr-only">
          Close
        </button>
      </dialog>
    </article>
  );
}
