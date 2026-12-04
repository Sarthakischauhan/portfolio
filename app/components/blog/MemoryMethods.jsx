"use client";

import { useEffect, useRef, useState } from "react";

const BLUE = "#8ca0cc";
const AMBER = "#cda059";
const GREEN = "#799e7c";
const TEAL = "#5a9a95";

const STEPS = [
  {
    title: "1. Task starts · recall before turn 1",
    badge: "key query < 10ms",
    accent: TEAL,
    note: "Before the first model call, the harness queries structured facts and searches scenario docs by task type.",
    stores: [
      {
        name: "Structured DB",
        kind: "SQLite / Postgres",
        state: "read",
        detail: "SELECT rules WHERE repo = 'app' → pnpm, pytest -q",
        color: BLUE,
      },
      {
        name: "Scenarios store",
        kind: "MongoDB · key search",
        state: "read",
        detail: "find({ task_key: 'oauth-callback' }) → redirect state checklist",
        color: TEAL,
      },
      {
        name: "Scratchpad",
        kind: "in-run working notes",
        state: "idle",
        detail: "empty — ready for mid-task notes",
        color: AMBER,
      },
    ],
  },
  {
    title: "2. Working · write to scratchpad",
    badge: "survives compaction",
    accent: AMBER,
    note: "As the agent reads files and hits dead ends, it writes short discoveries to its scratchpad so compaction won't erase them.",
    stores: [
      {
        name: "Structured DB",
        kind: "SQLite / Postgres",
        state: "idle",
        detail: "loaded in context · repo uses pnpm, pytest -q",
        color: BLUE,
      },
      {
        name: "Scenarios store",
        kind: "MongoDB · key search",
        state: "idle",
        detail: "loaded playbook · redirect state checklist",
        color: TEAL,
      },
      {
        name: "Scratchpad",
        kind: "in-run working notes",
        state: "write",
        detail: "write: 'middleware.ts strips ?state before /callback'",
        color: AMBER,
      },
    ],
  },
  {
    title: "3. Task ends · promote what lasted",
    badge: "background reflect",
    accent: GREEN,
    note: "After the run settles, durable facts update the structured DB and the solved path is indexed as a reusable scenario document.",
    stores: [
      {
        name: "Structured DB",
        kind: "SQLite / Postgres",
        state: "write",
        detail: "upsert: 'OAuth callback tests need COOKIE_SECRET=test'",
        color: BLUE,
      },
      {
        name: "Scenarios store",
        kind: "MongoDB · key search",
        state: "write",
        detail: "insert scenario { task_key: 'oauth-callback', steps: [...] }",
        color: TEAL,
      },
      {
        name: "Scratchpad",
        kind: "in-run working notes",
        state: "read",
        detail: "distilled into durable memory · cleared for next task",
        color: AMBER,
      },
    ],
  },
  {
    title: "4. Next similar task · instant head start",
    badge: "zero re-discovery",
    accent: TEAL,
    note: "Weeks later, a different session hits a matching task key and starts with the verified scenario and repo facts already in hand.",
    stores: [
      {
        name: "Structured DB",
        kind: "SQLite / Postgres",
        state: "read",
        detail: "inject: repo commands + COOKIE_SECRET=test",
        color: BLUE,
      },
      {
        name: "Scenarios store",
        kind: "MongoDB · key search",
        state: "read",
        detail: "hit: 'oauth-callback' scenario matched in 1 query",
        color: TEAL,
      },
      {
        name: "Scratchpad",
        kind: "in-run working notes",
        state: "idle",
        detail: "starts clean for this session's new findings",
        color: AMBER,
      },
    ],
  },
];

const STATE_LABEL = {
  read: { text: "← recall", color: GREEN },
  write: { text: "→ write", color: AMBER },
  idle: { text: "standby", color: "rgba(255,255,255,0.35)" },
};

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return inView;
}

export default function MemoryMethods({ caption, interval = 2800 }) {
  const frameRef = useRef(null);
  const inView = useInView(frameRef);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % STEPS.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  const current = STEPS[index];

  return (
    <figure className="not-prose my-8 space-y-3" ref={frameRef}>
      <div className="rounded-[3px] border border-white/10 bg-[#0a0a0a] p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-white">{current.title}</span>
          <div className="flex items-center gap-3">
            <span className="text-[10.5px] font-semibold transition-colors duration-300" style={{ color: current.accent }}>
              {current.badge}
            </span>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Memory steps">
              {STEPS.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={s.title}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(i);
                  }}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === index ? "14px" : "6px",
                    backgroundColor: i === index ? current.accent : "rgba(255,255,255,0.22)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2" role="img" aria-label={`${current.title}: ${current.note}`}>
          {current.stores.map((store) => {
            const active = store.state !== "idle";
            const badge = STATE_LABEL[store.state];
            return (
              <div
                key={store.name}
                className="rounded-[2px] border px-3 py-2 transition-all duration-500"
                style={{
                  borderColor: active ? store.color : "rgba(255,255,255,0.1)",
                  backgroundColor: active ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.015)",
                  opacity: active ? 1 : 0.52,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold" style={{ color: active ? store.color : "#EDEDED" }}>
                      {store.name}
                    </span>
                    <span className="text-[9.5px] text-white/40">{store.kind}</span>
                  </div>
                  <span className="text-[10px] font-semibold" style={{ color: badge.color }}>
                    {badge.text}
                  </span>
                </div>
                <div className="mt-1 truncate text-[10.5px] text-white/75">{store.detail}</div>
              </div>
            );
          })}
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
