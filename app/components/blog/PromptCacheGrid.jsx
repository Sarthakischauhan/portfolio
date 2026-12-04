"use client";

import { useEffect, useRef, useState } from "react";

// Each block represents a contiguous slice of the prompt prefix sent to the model.
// A provider can reuse cached tokens only up to the first byte that changes.
const BLOCKS = {
  tools: { label: "Tool schemas", color: "#d08a61" },
  system: { label: "System prompt", color: "#8a8a8a" },
  history: { label: "Earlier turns", color: "#8ca0cc" },
  memory: { label: "Memory", color: "#9d7cf0" },
  turn: { label: "New message", color: "#cda059" },
};

const CACHED_COLOR = "#799e7c";
const BUSTED_COLOR = "#db6767";

const FRAMES = [
  {
    tag: "Turn 1 · cold write",
    badge: "0% cached",
    tone: "neutral",
    segments: [
      { kind: "tools", cells: 10, state: "write" },
      { kind: "system", cells: 6, state: "write" },
      { kind: "memory", cells: 4, state: "write" },
      { kind: "turn", cells: 6, state: "write" },
    ],
  },
  {
    tag: "Turn 2 (before) · memory edited system prompt",
    badge: "10/32 cached · busted at system",
    tone: "bad",
    segments: [
      { kind: "tools", cells: 10, state: "hit" },
      { kind: "system", cells: 6, state: "busted" },
      { kind: "memory", cells: 4, state: "busted" },
      { kind: "history", cells: 6, state: "busted" },
      { kind: "turn", cells: 6, state: "write" },
    ],
  },
  {
    tag: "Turn 2 (after) · memory moved to the tail",
    badge: "16/32 cached · prefix intact",
    tone: "good",
    segments: [
      { kind: "tools", cells: 10, state: "hit" },
      { kind: "system", cells: 6, state: "hit" },
      { kind: "history", cells: 6, state: "write" },
      { kind: "memory", cells: 4, state: "write" },
      { kind: "turn", cells: 6, state: "write" },
    ],
  },
  {
    tag: "Turn 3 (after) · append-only history",
    badge: "26/36 cached · 72% hit",
    tone: "good",
    segments: [
      { kind: "tools", cells: 10, state: "hit" },
      { kind: "system", cells: 6, state: "hit" },
      { kind: "history", cells: 10, state: "hit" },
      { kind: "memory", cells: 4, state: "write" },
      { kind: "turn", cells: 6, state: "write" },
    ],
  },
  {
    tag: "Turn 8 (after) · long run, steady prefix",
    badge: "38/48 cached · 79% hit",
    tone: "good",
    segments: [
      { kind: "tools", cells: 10, state: "hit" },
      { kind: "system", cells: 6, state: "hit" },
      { kind: "history", cells: 22, state: "hit" },
      { kind: "memory", cells: 4, state: "write" },
      { kind: "turn", cells: 6, state: "write" },
    ],
  },
];

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.45,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return inView;
}

export default function PromptCacheGrid({ caption, interval = 2400 }) {
  const frameRef = useRef(null);
  const inView = useInView(frameRef);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % FRAMES.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  const current = FRAMES[index];
  const badgeColor =
    current.tone === "good"
      ? CACHED_COLOR
      : current.tone === "bad"
        ? BUSTED_COLOR
        : "#cda059";

  // Flatten into cells for an even 10-column prefix strip (max 50 cells = 5 rows).
  const flatCells = current.segments.flatMap((seg) =>
    Array.from({ length: seg.cells }, (_, idx) => ({
      kind: seg.kind,
      state: seg.state,
      first: idx === 0,
    }))
  );

  return (
    <figure className="not-prose my-8 space-y-3" ref={frameRef}>
      <div className="rounded-[3px] border border-white/10 bg-[#0a0a0a] p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5 sm:text-xs">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="font-semibold text-white">{current.tag}</span>
          <span className="font-semibold transition-colors duration-500" style={{ color: badgeColor }}>
            {current.badge}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="w-fit">
            <div
              className="grid grid-cols-10 gap-[5px]"
              role="img"
              aria-label={`${current.tag}: ${current.badge}`}
            >
              {Array.from({ length: 50 }, (_, i) => {
                const cell = flatCells[i];
                if (!cell) {
                  return (
                    <span
                      key={i}
                      className="h-3 w-3 rounded-[2px] border border-white/15 bg-transparent transition-all duration-500"
                    />
                  );
                }

                const baseColor = BLOCKS[cell.kind].color;
                const isHit = cell.state === "hit";
                const isBusted = cell.state === "busted";

                return (
                  <span
                    key={i}
                    className="h-3 w-3 rounded-[2px] border transition-all duration-500 ease-out"
                    style={{
                      backgroundColor: isHit
                        ? CACHED_COLOR
                        : isBusted
                          ? "transparent"
                          : baseColor,
                      borderColor: isHit
                        ? CACHED_COLOR
                        : isBusted
                          ? BUSTED_COLOR
                          : baseColor,
                      borderStyle: isBusted ? "dashed" : "solid",
                      opacity: isBusted ? 0.7 : 1,
                      transitionDelay: `${(i % 15) * 12}ms`,
                    }}
                  />
                );
              })}
            </div>
          </div>

          <ul className="grid min-w-0 flex-1 grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 sm:pl-6">
            {Object.entries(BLOCKS).map(([key, meta]) => {
              const seg = current.segments.find((s) => s.kind === key);
              const state = seg?.state;
              const statusText =
                state === "hit"
                  ? "cached"
                  : state === "busted"
                    ? "invalidated"
                    : state === "write"
                      ? "fresh"
                      : "—";
              const statusColor =
                state === "hit"
                  ? "text-[#799e7c]"
                  : state === "busted"
                    ? "text-[#db6767]"
                    : state === "write"
                      ? "text-white/60"
                      : "text-white/25";
              const swatchColor =
                state === "hit" ? CACHED_COLOR : state === "busted" ? BUSTED_COLOR : meta.color;

              return (
                <li key={key} className="contents">
                  <span
                    className="h-2.5 w-2.5 rounded-[2px] transition-colors duration-500"
                    style={{
                      backgroundColor: state === "busted" ? "transparent" : swatchColor,
                      border: state === "busted" ? `1px dashed ${BUSTED_COLOR}` : "none",
                      opacity: seg ? 1 : 0.25,
                    }}
                  />
                  <span className={seg ? "text-white/80" : "text-white/30"}>{meta.label}</span>
                  <span className={`text-right tabular-nums transition-colors duration-500 ${statusColor}`}>
                    {statusText}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
