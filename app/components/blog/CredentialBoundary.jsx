"use client";

import { useEffect, useRef, useState } from "react";

const GREEN = "#799e7c";
const AMBER = "#cda059";
const RED = "#db6767";

const PROBES = [
  {
    id: "read",
    tab: "read / search",
    actor: "Agent tool",
    attempt: "read_file via ../ or symlink",
    gate: "Normalize path -> match deny rules",
    outcome: "blocked before disk read",
    tone: "blocked",
    vaultState: "untouched",
  },
  {
    id: "shell",
    tab: "shell env",
    actor: "Child shell",
    attempt: "bash tries to inspect env vars",
    gate: "Omit provider keys from shell env",
    outcome: "keys absent in child process",
    tone: "blocked",
    vaultState: "untouched",
  },
  {
    id: "api",
    tab: "provider call",
    actor: "Harness runtime",
    attempt: "Outbound HTTPS inference request",
    gate: "Load 0600 vault / keychain in memory",
    outcome: "injected at API boundary only",
    tone: "allowed",
    vaultState: "read once",
  },
];

function VaultIcon({ color }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="7.5" cy="10" r="3.8" stroke={color} strokeWidth="1.35" />
      <path d="M11.3 10 H18 M15.2 10 V13.2 M18 10 V12.5" stroke={color} strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon({ color }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M10 2 L16.5 4.8 V9.6 C16.5 13.9 13.5 16.8 10 18.2 C6.5 16.8 3.5 13.9 3.5 9.6 V4.8 Z"
        stroke={color}
        strokeWidth="1.35"
      />
      <path d="M7 10.2 L9.2 12.4 L13.4 7.8" stroke={color} strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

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

export default function CredentialBoundary({ caption, interval = 2800 }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % PROBES.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  const current = PROBES[index];
  const isAllowed = current.tone === "allowed";
  const accent = isAllowed ? GREEN : RED;

  return (
    <figure className="not-prose my-7 space-y-3" ref={ref}>
      <div className="rounded-[3px] plate border border-white/10 bg-[#0a0a0a] p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-wider text-white/45">
            Credential boundary
          </span>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Credential access probes">
            {PROBES.map((probe, i) => {
              const active = i === index;
              return (
                <button
                  key={probe.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(i);
                  }}
                  className="rounded-[2px] border px-2 py-0.5 text-[10px] transition-colors"
                  style={{
                    borderColor: active ? (probe.tone === "allowed" ? GREEN : AMBER) : "rgba(255,255,255,0.12)",
                    backgroundColor: active ? "rgba(255,255,255,0.06)" : "transparent",
                    color: active ? "#EDEDED" : "rgba(255,255,255,0.5)",
                  }}
                >
                  {probe.tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
          {/* Source card */}
          <div className="flex flex-col justify-between rounded-[2px] border border-white/15 bg-white/[0.025] p-3">
            <div className="text-[9.5px] uppercase tracking-wider text-white/45">{current.actor}</div>
            <div className="mt-1.5 text-xs font-semibold text-white">{current.attempt}</div>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-white/60">
              <ShieldIcon color={AMBER} />
              <span className="truncate">{current.gate}</span>
            </div>
          </div>

          {/* Center decision pill */}
          <div className="flex items-center justify-center">
            <div
              className="rounded-[2px] border px-2.5 py-1 text-[10px] font-semibold transition-colors duration-300"
              style={{
                borderColor: accent,
                color: accent,
                backgroundColor: isAllowed ? "rgba(121, 158, 124, 0.14)" : "rgba(219, 103, 103, 0.14)",
              }}
            >
              {isAllowed ? "-> allow" : "x deny"}
            </div>
          </div>

          {/* Vault card */}
          <div
            className="flex flex-col justify-between rounded-[2px] border p-3 transition-colors duration-300"
            style={{
              borderColor: isAllowed ? GREEN : AMBER,
              backgroundColor: isAllowed ? "rgba(121, 158, 124, 0.08)" : "rgba(205, 160, 89, 0.06)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9.5px] uppercase tracking-wider text-white/50">User vault (0600)</span>
              <span className="text-[9.5px]" style={{ color: isAllowed ? GREEN : AMBER }}>
                {current.vaultState}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-white">
              <VaultIcon color={isAllowed ? GREEN : AMBER} />
              <span>Outside workspace</span>
            </div>
            <div className="mt-2 text-[10px]" style={{ color: accent }}>
              {current.outcome}
            </div>
          </div>
        </div>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-ink/60">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
