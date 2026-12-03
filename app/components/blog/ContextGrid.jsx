"use client";

import { useEffect, useRef, useState } from "react";

// A context window as a 10 x 10 grid: one cell is 1% of the window.
const WINDOW = 200_000;
const CELLS = 100;
const PER_CELL = WINDOW / CELLS;
const THRESHOLD = 80;

const KINDS = {
  system: { label: "System", color: "#8a8a8a" },
  schemas: { label: "Tool schemas", color: "#d08a61" },
  skills: { label: "Skills", color: "#9d7cf0" },
  messages: { label: "Messages", color: "#8ca0cc" },
  assistant: { label: "Assistant", color: "#cda059" },
  tools: { label: "Tool results", color: "#799e7c" },
  summary: { label: "Summary", color: "#5a9a95" },
};
const ORDER = ["system", "schemas", "skills", "messages", "assistant", "tools", "summary"];

const FIXED = [
  ...Array(2).fill("system"),
  ...Array(5).fill("schemas"),
  ...Array(1).fill("skills"),
];

// One turn: sometimes a user message, a model reply, and its tool results.
const turn = (i) => [
  ...(i % 4 === 0 ? ["messages"] : []),
  "assistant",
  "tools",
  ...(i % 3 === 0 ? ["tools"] : []),
];
const turns = (from, to) => {
  const out = [];
  for (let i = from; i < to; i++) turn(i).forEach((kind) => out.push({ kind, turn: i }));
  return out;
};

const fixedCells = () => FIXED.map((kind) => ({ kind, turn: -1 }));
const RECENT_FROM = 22;

const FRAMES = [
  {
    cells: fixedCells(),
    note: "Before you type a word: system prompt, tool schemas, and skills already take space.",
  },
  {
    cells: [...fixedCells(), ...turns(0, 5)],
    note: "Turns 1 to 5. Every model reply and tool result is added to the window.",
  },
  {
    cells: [...fixedCells(), ...turns(0, 13)],
    note: "Turn 13. Tool results (file reads, command output) are the biggest share.",
  },
  {
    cells: [...fixedCells(), ...turns(0, 28)],
    note: "Turn 28. The window crosses 80%, so the next turn triggers compaction.",
    alarm: true,
  },
  {
    cells: [...fixedCells(), ...turns(0, 28)].map((cell) =>
      cell.turn >= 0 && cell.turn < RECENT_FROM ? { ...cell, old: true } : cell
    ),
    note: "Split the history: turns 1 to 22 are old, turns 23 to 28 are recent and stay as they are.",
    alarm: true,
  },
  {
    cells: [...fixedCells(), ...Array(5).fill({ kind: "summary", turn: -1 }), ...turns(RECENT_FROM, 28)],
    note: "The model condenses the old turns into a short summary. System, tools, and skills stay.",
  },
  {
    cells: [
      ...fixedCells(),
      ...Array(5).fill({ kind: "summary", turn: -1 }),
      ...turns(RECENT_FROM, 36),
    ],
    note: "The run continues from the summary and recent turns, with plenty of room left.",
  },
];

const fmt = (n) => `~${Math.round(n).toLocaleString("en-US")}`;
const pct = (n) => `${((n / WINDOW) * 100).toFixed(1)}%`;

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

export default function ContextGrid({ caption, interval = 2360 }) {
  const frame = useRef(null);
  const inView = useInView(frame);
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

  const { cells, alarm, note } = FRAMES[index];
  const used = cells.length * PER_CELL;
  const counts = Object.fromEntries(ORDER.map((kind) => [kind, 0]));
  cells.forEach((cell) => (counts[cell.kind] += 1));
  const over = cells.length >= THRESHOLD;

  const stepBy = (delta) => {
    setPlaying(false);
    setIndex((i) => (i + delta + FRAMES.length) % FRAMES.length);
  };

  return (
    <figure className="not-prose my-8 space-y-3" ref={frame}>
      <div className="overflow-hidden rounded-[3px] border border-white/10 bg-[#0a0a0a]">
        <div className="p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5 sm:text-xs">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold text-white">{fmt(used)}</span>
            <span className="text-white/45">/ {WINDOW.toLocaleString("en-US")} tokens</span>
            <span className="text-white/30">·</span>
            <span
              className="font-semibold transition-colors duration-500"
              style={{ color: over || alarm ? "#db6767" : "#cda059" }}
            >
              {pct(used)}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="relative w-fit">
              <div className="grid grid-cols-10 gap-[5px]" role="img" aria-label={`Context window ${pct(used)} full`}>
                {Array.from({ length: CELLS }, (_, i) => {
                  const cell = cells[i];
                  const color = cell ? KINDS[cell.kind].color : "transparent";
                  return (
                    <span
                      key={i}
                      className="h-3 w-3 rounded-[2px] border transition-all duration-500 ease-out"
                      style={{
                        backgroundColor: cell && !cell.old ? color : "transparent",
                        borderColor: cell ? color : "rgba(255,255,255,0.22)",
                        borderStyle: cell?.old ? "dashed" : "solid",
                        opacity: cell?.old ? 0.55 : 1,
                        transitionDelay: `${(i % 20) * 12}ms`,
                      }}
                    />
                  );
                })}
              </div>
              {/* The compaction line sits under row 8: 80% of the window. */}
              <div
                className="pointer-events-none absolute -left-1 -right-1 border-t border-dashed transition-colors duration-500"
                style={{ top: "calc(8 * 17px - 3px)", borderColor: over || alarm ? "#db6767" : "rgba(219,103,103,0.45)" }}
              />
              <span
                className="absolute -right-1 translate-x-full pl-1 text-[9px] tracking-wide transition-colors duration-500"
                style={{ top: "calc(8 * 17px - 10px)", color: over || alarm ? "#db6767" : "rgba(219,103,103,0.6)" }}
              >
                80%
              </span>
            </div>

            <ul className="grid min-w-0 flex-1 grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 sm:pl-6">
              {ORDER.map((kind) => {
                const n = counts[kind];
                const muted = n === 0;
                return (
                  <li key={kind} className="contents">
                    <span
                      className="h-2.5 w-2.5 rounded-[2px] transition-opacity duration-500"
                      style={{ backgroundColor: KINDS[kind].color, opacity: muted ? 0.25 : 1 }}
                    />
                    <span className={`transition-colors duration-500 ${muted ? "text-white/30" : "text-white/80"}`}>
                      {KINDS[kind].label}
                    </span>
                    <span className={`text-right tabular-nums ${muted ? "text-white/25" : "text-white/60"}`}>
                      {pct(n * PER_CELL)}
                    </span>
                  </li>
                );
              })}
              <li className="contents">
                <span className="h-2.5 w-2.5 rounded-[2px] border border-white/30" />
                <span className="text-white/45">Remaining</span>
                <span className="text-right tabular-nums text-white/45">{pct(WINDOW - used)}</span>
              </li>
            </ul>
          </div>
        </div>
        {note && (
          <div className="flex items-start justify-between gap-3 border-t border-white/10 bg-[#0d0d0d] px-4 py-2.5 text-[11px] leading-relaxed text-white/70">
            <p className="min-h-[2.25rem] flex-1" aria-live="polite">
              <span className="mr-2 font-mono text-[10px] text-[#cda059]">
                {index + 1}/{FRAMES.length}
              </span>
              {note}
            </p>
            <div className="flex shrink-0 items-center gap-1 pt-0.5 font-mono text-[11px] text-white/40">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous frame"
                className="px-1 transition-colors hover:text-white"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause animation" : "Play animation"}
                className="px-1 text-[10px] transition-colors hover:text-white"
              >
                {playing ? "pause" : "play"}
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next frame"
                className="px-1 transition-colors hover:text-white"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
