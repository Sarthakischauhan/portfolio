"use client";

import { useEffect, useRef, useState } from "react";

// One context window as a growing progress bar: 100 units = 50,000 tokens.
const WINDOW = 50_000;
const PER_UNIT = WINDOW / 100;

const GREEN = "#799e7c";
const AMBER = "#cda059";
const RED = "#db6767";

const SEGMENTS = ["tools", "system", "turn1", "turn2", "turn3"];

const STAGES = [
  {
    id: "t1",
    tab: "Turn 1",
    statusLabel: "0% cached",
    tone: "write",
    prefixPct: 0,
    brokenAtPct: null,
    rulerLabel: "no saved prefix yet · writing initial cache",
    note: "Turn 1 (cold start): tools, system, and turn 1 are computed fresh and saved as the initial prefix.",
    blocks: {
      tools: { w: 16, label: "tools", sub: "new", state: "write" },
      system: { w: 18, label: "system", sub: "new", state: "write" },
      turn1: { w: 18, label: "turn 1", sub: "new", state: "write" },
      turn2: { w: 0, label: "turn 2", sub: "new", state: "write" },
      turn3: { w: 0, label: "turn 3", sub: "new", state: "write" },
    },
  },
  {
    id: "t2",
    tab: "Turn 2",
    statusLabel: "72% cached",
    tone: "hit",
    prefixPct: 52,
    brokenAtPct: null,
    rulerLabel: "✓ prefix reused (tools → system → turn 1)",
    note: "Turn 2 (append-only): the prefix matches byte-for-byte, so tools, system, and turn 1 read from cache. Only turn 2 runs fresh.",
    blocks: {
      tools: { w: 16, label: "tools", sub: "hit", state: "hit" },
      system: { w: 18, label: "system", sub: "hit", state: "hit" },
      turn1: { w: 18, label: "turn 1", sub: "hit", state: "hit" },
      turn2: { w: 20, label: "turn 2", sub: "new", state: "write" },
      turn3: { w: 0, label: "turn 3", sub: "new", state: "write" },
    },
  },
  {
    id: "bug",
    tab: "Turn 3 (bug)",
    statusLabel: "17% cached · busted",
    tone: "miss",
    prefixPct: 16,
    brokenAtPct: 16,
    rulerLabel: "✕ system edited mid-run — everything after tools recomputes",
    note: "Turn 3 (incorrect): injecting memory into system changes that block. Only tools stays cached; every turn after it misses.",
    blocks: {
      tools: { w: 16, label: "tools", sub: "hit", state: "hit" },
      system: { w: 22, label: "sys+mem", sub: "edited", state: "busted" },
      turn1: { w: 18, label: "turn 1", sub: "miss", state: "busted" },
      turn2: { w: 20, label: "turn 2", sub: "miss", state: "busted" },
      turn3: { w: 18, label: "turn 3", sub: "miss", state: "busted" },
    },
  },
];

const BLOCK_STYLE = {
  hit: {
    bg: "rgba(121, 158, 124, 0.24)",
    border: GREEN,
    text: "#dcefdc",
    sub: GREEN,
    dashed: false,
  },
  write: {
    bg: "rgba(205, 160, 89, 0.2)",
    border: AMBER,
    text: "#f4e3c3",
    sub: AMBER,
    dashed: false,
  },
  busted: {
    bg: "rgba(219, 103, 103, 0.18)",
    border: RED,
    text: "#f5bcbc",
    sub: RED,
    dashed: true,
  },
};

const fmt = (n) => `~${Math.round(n).toLocaleString("en-US")}`;
const pct = (part, total) => (total === 0 ? "0%" : `${Math.round((part / total) * 100)}%`);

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

export default function PromptCacheGrid({ caption, interval = 2900 }) {
  const frameRef = useRef(null);
  const inView = useInView(frameRef);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % STAGES.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  const stage = STAGES[index];
  const toneColor = stage.tone === "hit" ? GREEN : stage.tone === "miss" ? RED : AMBER;

  let hitUnits = 0;
  let writeUnits = 0;
  let bustedUnits = 0;
  SEGMENTS.forEach((id) => {
    const b = stage.blocks[id];
    if (b.w === 0) return;
    if (b.state === "hit") hitUnits += b.w;
    else if (b.state === "write") writeUnits += b.w;
    else bustedUnits += b.w;
  });

  const usedUnits = hitUnits + writeUnits + bustedUnits;
  const usedTokens = usedUnits * PER_UNIT;
  const bustedSpan = Math.max(0, usedUnits - stage.prefixPct);

  const legend = [
    { key: "hit", label: "Cached read", color: GREEN, units: hitUnits, dashed: false },
    { key: "write", label: "Computed (new)", color: AMBER, units: writeUnits, dashed: false },
    { key: "busted", label: "Recomputed (busted)", color: RED, units: bustedUnits, dashed: true },
  ];

  return (
    <figure className="not-prose my-8 space-y-3" ref={frameRef}>
      <div className="rounded-[3px] plate border border-white/10 bg-[#0a0a0a] p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5 sm:text-xs">
        {/* Top live counter + subtle in-place stage selector (mirrors ContextGrid) */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold tabular-nums text-white">{fmt(usedTokens)}</span>
            <span className="text-white/45">/ {WINDOW.toLocaleString("en-US")} tokens</span>
            <span className="text-white/30">·</span>
            <span className="font-semibold transition-colors duration-500" style={{ color: toneColor }}>
              {stage.statusLabel}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[10px]" role="group" aria-label="Prompt cache turns">
            {STAGES.map((s, i) => {
              const active = i === index;
              const activeCol = s.tone === "hit" ? GREEN : s.tone === "miss" ? RED : AMBER;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(i);
                  }}
                  className="rounded-[2px] border px-1.5 py-0.5 transition-colors duration-300"
                  style={{
                    borderColor: active ? activeCol : "rgba(255,255,255,0.12)",
                    color: active ? activeCol : "rgba(255,255,255,0.45)",
                    backgroundColor: active ? "rgba(255,255,255,0.04)" : "transparent",
                  }}
                >
                  {s.tab}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause animation" : "Play animation"}
              className="ml-0.5 px-1 text-[10px] text-white/40 transition-colors hover:text-white/80"
            >
              {playing ? "pause" : "play"}
            </button>
          </div>
        </div>

        {/* Growing in-place context progress bar */}
        <div className="mt-4 space-y-2" role="img" aria-label={`${stage.tab}: ${stage.note}`}>
          <div className="relative h-12 w-full rounded-[3px] border border-white/15 bg-white/[0.02] p-1">
            <div className="flex h-full w-full items-stretch">
              {SEGMENTS.map((id, i) => {
                const block = stage.blocks[id];
                const st = BLOCK_STYLE[block.state];
                const visible = block.w > 0;
                const cascadeDelay =
                  stage.tone === "miss" && block.state === "busted" ? `${Math.max(0, i - 1) * 95}ms` : "0ms";

                return (
                  <div
                    key={id}
                    className="h-full shrink-0 overflow-hidden transition-all duration-700 ease-out"
                    style={{
                      width: `${block.w}%`,
                      paddingRight: visible ? "3px" : "0px",
                      opacity: visible ? 1 : 0,
                      transitionDelay: cascadeDelay,
                    }}
                  >
                    <div
                      className="flex h-full w-full flex-col justify-center overflow-hidden rounded-[2px] border px-1 transition-colors duration-500 sm:px-1.5"
                      style={{
                        borderStyle: st.dashed ? "dashed" : "solid",
                        borderColor: st.border,
                        backgroundColor: st.bg,
                        transitionDelay: cascadeDelay,
                      }}
                    >
                      <span className="truncate text-[9px] font-semibold leading-tight sm:text-[10px]" style={{ color: st.text }}>
                        {block.label}
                      </span>
                      <span className="truncate text-[8px] leading-tight sm:text-[9px]" style={{ color: st.sub }}>
                        {block.sub}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Aligned prefix-cache progress ruler (matches outer bar padding exactly) */}
          <div className="space-y-1 px-1">
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              {/* Cached prefix (green) */}
              <div
                className="absolute inset-y-0 left-0 transition-all duration-700 ease-out"
                style={{
                  width: `${stage.prefixPct}%`,
                  backgroundColor: GREEN,
                }}
              />
              {/* Newly computed tail (amber) */}
              <div
                className="absolute inset-y-0 transition-all duration-700 ease-out"
                style={{
                  left: `${stage.prefixPct}%`,
                  width: stage.brokenAtPct === null ? `${writeUnits}%` : "0%",
                  backgroundColor: AMBER,
                }}
              />
              {/* Invalidated tail (dashed red) */}
              <div
                className="absolute inset-y-0 transition-all duration-700 ease-out"
                style={{
                  left: `${stage.brokenAtPct ?? usedUnits}%`,
                  width: stage.brokenAtPct !== null ? `${bustedSpan}%` : "0%",
                  backgroundImage: `repeating-linear-gradient(90deg, ${RED} 0 5px, transparent 5px 8px)`,
                  opacity: stage.brokenAtPct !== null ? 0.9 : 0,
                }}
              />
            </div>
            <div
              className="text-[10px] transition-colors duration-500"
              style={{ color: stage.tone === "miss" ? RED : stage.tone === "hit" ? GREEN : AMBER }}
            >
              {stage.rulerLabel}
            </div>
          </div>
        </div>

        {/* Breakdown legend (mirrors ContextGrid's legend structure) */}
        <ul className="mt-4 grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 border-t border-white/10 pt-3">
          {legend.map((item) => {
            const muted = item.units === 0;
            return (
              <li key={item.key} className="contents">
                <span
                  className="h-2.5 w-2.5 rounded-[2px] border transition-opacity duration-500"
                  style={{
                    backgroundColor: item.dashed ? "transparent" : item.color,
                    borderColor: item.color,
                    borderStyle: item.dashed ? "dashed" : "solid",
                    opacity: muted ? 0.25 : 1,
                  }}
                />
                <span className={`transition-colors duration-500 ${muted ? "text-white/30" : "text-white/80"}`}>
                  {item.label}
                </span>
                <span className={`text-right tabular-nums ${muted ? "text-white/25" : "text-white/60"}`}>
                  {fmt(item.units * PER_UNIT)} · {pct(item.units, usedUnits)}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] leading-snug text-white/65">
          {stage.note}
        </p>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-ink/60">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
