"use client";

import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";

// Captures come from each project's own site. Every one has a light and a dark version.
const CAPTURES = {
  osmo: {
    alt: "An Osmo conversation about what slows down a spoken reply",
    size: { light: [2880, 1800], dark: [2880, 1800] },
  },
  symphony: {
    alt: "Symphony running in a terminal, with its command menu open",
    size: { light: [2560, 1570], dark: [2560, 1570] },
  },
  somnia: {
    alt: "Somnia’s list of memories saved by coding agents",
    size: { light: [1280, 800], dark: [960, 540] },
  },
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Both versions are in the page, but a hidden lazy image is never downloaded. */
function Themed({ src, alt, size, className = "" }) {
  return ["light", "dark"].map((theme) => {
    const [width, height] = size[theme];
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={theme}
        src={`${src}-${theme}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        className={`${theme === "light" ? "dark:hidden" : "hidden dark:block"} ${className}`}
      />
    );
  });
}

const SCENE = { light: [1200, 750], dark: [1200, 750] };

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
    delete dialog.current.dataset.closing;
    full.current.getAnimations().forEach((a) => a.cancel());
    closing.current = false;
  };

  return (
    <article>
      <button
        type="button"
        onClick={open}
        aria-label={`Expand the ${project.title} screenshot`}
        className="capture relative flex aspect-[4/3] w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-xl"
      >
        <Themed
          src={`/home/scenes/${project.name}`}
          alt=""
          size={SCENE}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span ref={card} className="mac-window w-[87%] sm:w-[82%]">
          <TitleBar title={project.title} />
          <Themed src={`/home/${project.name}`} {...CAPTURES[project.name]} className="h-auto w-full" />
        </span>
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
        <div ref={full} className="mac-window lightbox-frame">
          <TitleBar title={project.title} />
          <div className="lightbox-pan">
            <Themed src={`/home/${project.name}`} {...CAPTURES[project.name]} />
          </div>
        </div>
        <button type="button" className="sr-only">
          Close
        </button>
      </dialog>
    </article>
  );
}
