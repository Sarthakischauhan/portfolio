"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";

// Captures come from each project's own site. Every one has a light and a dark version.
const CAPTURES = {
  osmo: {
    alt: "An Osmo conversation about what slows down a spoken reply",
    light: [2880, 1800],
    dark: [2880, 1800],
  },
  symphony: {
    alt: "Symphony running in a terminal, with its command menu open",
    light: [2560, 1570],
    dark: [2560, 1570],
  },
  somnia: {
    alt: "Somnia’s list of memories saved by coding agents",
    light: [1280, 800],
    dark: [960, 540],
  },
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Both versions are in the page, but a hidden lazy image is never downloaded. */
function Themed({ name, crop = false, className = "" }) {
  return ["light", "dark"].map((theme) => {
    const [width, height] = crop ? [1200, 675] : CAPTURES[name][theme];
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={theme}
        src={`/home/${name}-${theme}${crop ? "-crop" : ""}.webp`}
        alt={CAPTURES[name].alt}
        width={width}
        height={height}
        loading="lazy"
        className={`${theme === "light" ? "dark:hidden" : "hidden dark:block"} ${className}`}
      />
    );
  });
}

export default function ProjectCard({ project }) {
  const card = useRef(null);
  const dialog = useRef(null);
  const full = useRef(null);
  const closing = useRef(false);

  // Grow the full capture out of the card, and shrink it back on close
  const fly = (reverse) => {
    const from = card.current.getBoundingClientRect();
    const to = full.current.getBoundingClientRect();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !to.width) {
      return Promise.resolve();
    }
    const frames = [
      {
        transformOrigin: "0 0",
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
        opacity: 0,
      },
      { opacity: 1, offset: 0.5 },
      { transformOrigin: "0 0", transform: "none", opacity: 1 },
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
    const visible = [...full.current.children].find((img) => img.offsetWidth);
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
    delete dialog.current.dataset.closing;
    full.current.getAnimations().forEach((a) => a.cancel());
    closing.current = false;
  };

  return (
    <article>
      <button
        ref={card}
        type="button"
        onClick={open}
        aria-label={`Expand the ${project.title} screenshot`}
        className="capture block w-full cursor-zoom-in overflow-hidden rounded-lg border border-ink/10"
      >
        <Themed name={project.name} crop className="h-auto w-full" />
      </button>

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
        <div ref={full} className="lightbox-frame">
          <Themed name={project.name} />
        </div>
        <button type="button" className="sr-only">
          Close
        </button>
      </dialog>
    </article>
  );
}
