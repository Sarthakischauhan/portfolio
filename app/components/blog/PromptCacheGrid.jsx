"use client";

import { useEffect, useRef, useState } from "react";

const GREEN = "#799e7c";
const AMBER = "#cda059";
const RED = "#db6767";

// Every column uses exact percentage widths so "In cache" and "This request"
// align vertically—making prefix matches and mismatches obvious at a glance.
const FRAMES = [
  {
    title: "1. Turn 1 · Cold start",
    badge: "0% cached",
    tone: "write",
    note: "Nothing is cached yet. The provider processes the whole prompt and saves it.",
    cached: [],
    current: [
      { label: "tools", w: 22, state: "write" },
      { label: "system", w: 18, state: "write" },
      { label: "user₁", w: 14, state: "write" },
    ],
  },
  {
    title: "2. Turn 2 (bug) · Memory edits system",
    badge: "cache busted at system",
    tone: "miss",
    note: "system changed to system+mem. Even though user₁ is unchanged, it misses too.",
    cached: [
      { label: "tools", w: 22 },
      { label: "system", w: 18 },
      { label: "user₁", w: 14 },
    ],
    current: [
      { label: "tools", w: 22, state: "hit" },
      { label: "system+mem", w: 23, state: "busted" },
      { label: "user₁", w: 14, state: "busted" },
      { label: "asst₁+user₂", w: 22, state: "busted" },
    ],
  },
  {
    title: "3. Turn 2 (fix) · Memory moved to end",
    badge: "tools + system + user₁ cached",
    tone: "hit",
    note: "Prefix matches Turn 1 byte-for-byte. Only the new tail at the end is computed.",
    cached: [
      { label: "tools", w: 22 },
      { label: "system", w: 18 },
      { label: "user₁", w: 14 },
    ],
    current: [
      { label: "tools", w: 22, state: "hit" },
      { label: "system", w: 18, state: "hit" },
      { label: "user₁", w: 14, state: "hit" },
      { label: "asst₁+mem+user₂", w: 27, state: "write" },
    ],
  },
  {
    title: "4. Turn 3 · Append-only history",
    badge: "80% read from cache",
    tone: "hit",
    note: "Turn 2 is now part of the saved prefix. Only the newest reply and message run fresh.",
    cached: [
      { label: "tools", w: 22 },
      { label: "system", w: 18 },
      { label: "turns 1–2 + mem", w: 41 },
    ],
    current: [
      { label: "tools", w: 22, state: "hit" },
      { label: "system", w: 18, state: "hit" },
      { label: "turns 1–2 + mem", w: 41, state: "hit" },
      { label: "new", w: 19, state: "write" },
    ],
  },
];

const STYLE = {
  hit: {
    bg: "rgba(121, 158, 124, 0.24)",
    border: GREEN,
    text: "#dcefdc",
    sub: "✓ cached",
    subColor: GREEN,
    dashed: false,
  },
  write: {
    bg: "rgba(205, 160, 89, 0.18)",
    border: AMBER,
    text: "#f4e3c3",
    sub: "computed",
    subColor: AMBER,
    dashed: false,
  },
  busted: {
    bg: "rgba(219, 103, 103, 0.16)",
    border: RED,
    text: "#f5bcbc",
    sub: "✕ recomputed",
    subColor: RED,
    dashed: true,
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

export default function PromptCacheGrid({ caption, interval = 2800 }) {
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
    current.tone === "hit" ? GREEN : current.tone === "miss" ? RED : AMBER;

  return (
    <figure className="not-prose my-8 space-y-3" ref={frameRef}>
      <div className="rounded-[3px] border border-white/10 bg-[#0a0a0a] p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5">
        {/* Header + clickable frame dots */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-white">{current.title}</span>
          <div className="flex items-center gap-3">
            <span className="text-[10.5px] font-semibold transition-colors duration-300" style={{ color: badgeColor }}>
              {current.badge}
            </span>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Prompt cache steps">
              {FRAMES.map((f, i) => (
                <button
                  key={f.title}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={f.title}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(i);
                  }}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === index ? "14px" : "6px",
                    backgroundColor: i === index ? badgeColor : "rgba(255,255,255,0.22)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Two aligned rows: saved cache on top, current request below */}
        <div className="mt-4 space-y-3" role="img" aria-label={`${current.title}: ${current.note}`}>
          <div>
            <div className="mb-1 text-[9.5px] uppercase tracking-wider text-white/40">
              Saved from previous turn
            </div>
            <div className="flex h-9 w-full items-stretch gap-1">
              {current.cached.length === 0 ? (
                <div className="flex w-full items-center rounded-[2px] border border-dashed border-white/15 px-2.5 text-[10px] text-white/30">
                  empty cache
                </div>
              ) : (
                current.cached.map((b) => (
                  <div
                    key={b.label}
                    className="flex items-center overflow-hidden rounded-[2px] border border-white/20 bg-white/[0.04] px-2 text-[10px] text-white/65"
                    style={{ width: `${b.w}%` }}
                  >
                    <span className="truncate">{b.label}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="mb-1 text-[9.5px] uppercase tracking-wider text-white/40">
              Sent on this turn
            </div>
            <div className="flex h-12 w-full items-stretch gap-1">
              {current.current.map((b) => {
                const st = STYLE[b.state];
                return (
                  <div
                    key={`${b.label}-${b.state}`}
                    className="flex flex-col justify-center overflow-hidden rounded-[2px] border px-2 transition-all duration-500"
                    style={{
                      width: `${b.w}%`,
                      backgroundColor: st.bg,
                      borderColor: st.border,
                      borderStyle: st.dashed ? "dashed" : "solid",
                    }}
                  >
                    <span className="truncate text-[10px] font-semibold" style={{ color: st.text }}>
                      {b.label}
                    </span>
                    <span className="truncate text-[9px]" style={{ color: st.subColor }}>
                      {st.sub}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-3.5 border-t border-white/10 pt-2.5 text-[11px] leading-snug text-white/65">
          {current.note}
        </p>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
