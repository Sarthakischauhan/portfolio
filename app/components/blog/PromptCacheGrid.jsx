"use client";

import { useEffect, useRef, useState } from "react";

// Modeled on Anthropic & OpenAI prompt caching docs:
// Prefix order is strictly: tools -> system -> messages.
// A cache hit reuses saved KV states from the start up to the last matching breakpoint;
// changing one byte earlier invalidates that block and everything after it.
const GREEN = "#799e7c";
const AMBER = "#cda059";
const RED = "#db6767";
const MUTED = "#8a8a8a";

const FRAMES = [
  {
    title: "Request 1 · cold start",
    summary: "write prefix to cache",
    tone: "write",
    blocks: [
      { id: "tools", label: "tools", units: 6, status: "write" },
      { id: "system", label: "system", units: 4, status: "write" },
      { id: "msg1", label: "user₁", units: 3, status: "write", breakpoint: true },
    ],
    legend: [
      { name: "tools", detail: "schemas", state: "write" },
      { name: "system", detail: "instructions", state: "write" },
      { name: "messages", detail: "user₁", state: "write" },
    ],
  },
  {
    title: "Request 2 (bug) · memory edited system",
    summary: "invalidated from system →",
    tone: "miss",
    blocks: [
      { id: "tools", label: "tools", units: 6, status: "read" },
      { id: "system", label: "system*", units: 5, status: "busted" },
      { id: "msg1", label: "user₁ + asst₁", units: 4, status: "busted" },
      { id: "msg2", label: "user₂", units: 3, status: "write", breakpoint: true },
    ],
    legend: [
      { name: "tools", detail: "prefix matched", state: "read" },
      { name: "system*", detail: "byte changed → miss", state: "busted" },
      { name: "messages", detail: "cascade invalidated", state: "busted" },
    ],
  },
  {
    title: "Request 2 (fix) · memory moved to tail",
    summary: "KV cache read + tail write",
    tone: "hit",
    blocks: [
      { id: "tools", label: "tools", units: 6, status: "read" },
      { id: "system", label: "system", units: 4, status: "read" },
      { id: "msg1", label: "user₁", units: 3, status: "read", breakpoint: true },
      { id: "tail", label: "asst₁ + mem + user₂", units: 6, status: "write", nextBreakpoint: true },
    ],
    legend: [
      { name: "tools", detail: "KV read (cached)", state: "read" },
      { name: "system", detail: "KV read (cached)", state: "read" },
      { name: "messages", detail: "user₁ read · tail written", state: "hit_tail" },
    ],
  },
  {
    title: "Request 3 · append-only turn",
    summary: "breakpoint moves forward",
    tone: "hit",
    blocks: [
      { id: "tools", label: "tools", units: 6, status: "read" },
      { id: "system", label: "system", units: 4, status: "read" },
      { id: "hist", label: "turns 1–2 + mem", units: 9, status: "read", breakpoint: true },
      { id: "msg3", label: "asst₂ + user₃", units: 4, status: "write", nextBreakpoint: true },
    ],
    legend: [
      { name: "tools", detail: "KV read (cached)", state: "read" },
      { name: "system", detail: "KV read (cached)", state: "read" },
      { name: "messages", detail: "turns 1–2 read · user₃ new", state: "hit_tail" },
    ],
  },
];

const STATUS_STYLE = {
  read: {
    bg: "rgba(121, 158, 124, 0.22)",
    border: GREEN,
    text: "#d8ebd9",
    badge: "✓ cached",
    badgeColor: GREEN,
    dashed: false,
  },
  write: {
    bg: "rgba(205, 160, 89, 0.16)",
    border: AMBER,
    text: "#f3e2c2",
    badge: "◀ write",
    badgeColor: AMBER,
    dashed: false,
  },
  busted: {
    bg: "rgba(219, 103, 103, 0.12)",
    border: RED,
    text: "#f3b4b4",
    badge: "✕ invalidated",
    badgeColor: RED,
    dashed: true,
  },
  hit_tail: {
    badge: "✓ read + ◀ write",
    badgeColor: GREEN,
  },
};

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

export default function PromptCacheGrid({ caption, interval = 2500 }) {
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
  const summaryColor =
    current.tone === "hit" ? GREEN : current.tone === "miss" ? RED : AMBER;

  return (
    <figure className="not-prose my-8 space-y-3" ref={frameRef}>
      <div className="rounded-[3px] border border-white/10 bg-[#0a0a0a] p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5 sm:text-xs">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="font-semibold text-white">{current.title}</span>
          <span className="font-semibold transition-colors duration-500" style={{ color: summaryColor }}>
            {current.summary}
          </span>
        </div>

        {/* Ordered prefix strip: tools -> system -> messages */}
        <div className="mt-4 space-y-2" role="img" aria-label={`${current.title}: ${current.summary}`}>
          <div className="flex flex-wrap items-stretch gap-1.5">
            {current.blocks.map((block, idx) => {
              const st = STATUS_STYLE[block.status];
              return (
                <div
                  key={block.id}
                  className="flex flex-col justify-between rounded-[2px] border px-2.5 py-2 transition-all duration-500"
                  style={{
                    flexGrow: block.units,
                    flexBasis: `${block.units * 14}px`,
                    backgroundColor: st.bg,
                    borderColor: st.border,
                    borderStyle: st.dashed ? "dashed" : "solid",
                    transitionDelay: `${idx * 45}ms`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-semibold" style={{ color: st.text }}>
                      {block.label}
                    </span>
                    {(block.breakpoint || block.nextBreakpoint) && (
                      <span
                        className="text-[9px] tracking-tight"
                        style={{ color: block.nextBreakpoint ? AMBER : GREEN }}
                      >
                        ◀ cache
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[9.5px] opacity-85" style={{ color: st.badgeColor }}>
                    {block.status === "read"
                      ? "✓ KV read"
                      : block.status === "busted"
                        ? "✕ miss"
                        : "new"}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[9.5px] text-white/40">
            <span>prefix order: tools → system → messages</span>
            <span>{index + 1}/{FRAMES.length}</span>
          </div>
        </div>

        {/* Layer breakdown matching ContextGrid */}
        <ul className="mt-4 grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 border-t border-white/10 pt-3">
          {current.legend.map((row) => {
            const st = STATUS_STYLE[row.state];
            const dotColor =
              row.state === "read" || row.state === "hit_tail"
                ? GREEN
                : row.state === "busted"
                  ? RED
                  : AMBER;
            return (
              <li key={row.name} className="contents">
                <span
                  className="h-2.5 w-2.5 rounded-[2px] transition-colors duration-500"
                  style={{
                    backgroundColor: row.state === "busted" ? "transparent" : dotColor,
                    border: row.state === "busted" ? `1px dashed ${RED}` : "none",
                  }}
                />
                <span className="text-white/80">
                  {row.name} <span className="text-white/40">· {row.detail}</span>
                </span>
                <span className="text-right tabular-nums transition-colors duration-500" style={{ color: st.badgeColor }}>
                  {st.badge}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
