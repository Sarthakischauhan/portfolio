"use client";

import { useEffect, useRef, useState } from "react";

const AMBER = "#cda059";
const BLUE = "#8ca0cc";
const GREEN = "#799e7c";
const RED = "#db6767";

const LAYERS = [
  {
    id: "policy",
    label: "Approval policy",
    layer: "User-space · Symphony",
    accent: AMBER,
    summary: "Checked before each tool runs. Stops bad paths early, but an approved shell still runs as your user.",
    rules: [
      "before_tool: match deny -> allow -> ask",
      "normalize ../ and resolve symlinks first",
      "shell child: inherits user permissions",
    ],
    tests: [
      { target: "patch outside workspace", result: "asked / denied", blocked: true },
      { target: "approved bash -> curl", result: "allowed as user", blocked: false },
    ],
  },
  {
    id: "seatbelt",
    label: "Seatbelt",
    layer: "macOS kernel · sandbox-exec",
    accent: BLUE,
    summary: "Kernel profile wraps the spawned process. Even an approved shell cannot read secrets or open sockets outside rules.",
    rules: [
      "(deny file-read* file-write* (home))",
      "(allow file-write* (subpath workspace))",
      "(deny network-outbound)",
    ],
    tests: [
      { target: "cat outside workspace", result: "EPERM by kernel", blocked: true },
      { target: "curl exfiltration", result: "socket denied", blocked: true },
    ],
  },
  {
    id: "landlock",
    label: "Landlock",
    layer: "Linux kernel · LSM + seccomp",
    accent: GREEN,
    summary: "Kernel file-descriptor rules and syscall filters lock down the child tree with no root privileges required.",
    rules: [
      "LANDLOCK_ACCESS_FS: workspace fd only",
      "PR_SET_NO_NEW_PRIVS: no escalation",
      "seccomp-bpf: filter network syscalls",
    ],
    tests: [
      { target: "openat() outside workspace", result: "EACCES by kernel", blocked: true },
      { target: "unexpected syscall / net", result: "blocked by seccomp", blocked: true },
    ],
  },
];

function PolicyShield({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2 L16.5 4.8 V9.6 C16.5 13.9 13.5 16.8 10 18.2 C6.5 16.8 3.5 13.9 3.5 9.6 V4.8 Z"
        stroke={color}
        strokeWidth="1.4"
      />
      <path d="M7 10.2 L9.2 12.4 L13.4 7.8" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function AppleLogo({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill={color} aria-hidden="true">
      <path d="M12.6 9.6 C12.6 7.8 14.1 6.9 14.2 6.8 C13.3 5.5 12 5.3 11.5 5.3 C10.3 5.2 9.2 6 8.6 6 C8 6 7.1 5.3 6.1 5.3 C4.8 5.3 3.6 6.1 2.9 7.3 C1.5 9.7 2.5 13.3 3.9 15.3 C4.6 16.3 5.4 17.4 6.5 17.3 C7.5 17.3 7.9 16.7 9.1 16.7 C10.3 16.7 10.7 17.3 11.8 17.3 C12.9 17.3 13.6 16.3 14.3 15.3 C15.1 14.1 15.4 13 15.4 12.9 C15.3 12.8 12.6 11.8 12.6 9.6 Z" />
      <path d="M10.7 4 C11.3 3.3 11.7 2.3 11.6 1.3 C10.7 1.3 9.7 1.9 9.1 2.6 C8.6 3.2 8.1 4.2 8.3 5.2 C9.2 5.3 10.1 4.7 10.7 4 Z" />
    </svg>
  );
}

function KernelLock({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <rect x="3.5" y="8" width="11" height="8" rx="1.6" stroke={color} strokeWidth="1.4" />
      <path d="M6 8 V5.6 C6 3.6 12 3.6 12 5.6 V8" stroke={color} strokeWidth="1.4" />
      <circle cx="9" cy="12" r="1.1" fill={color} />
    </svg>
  );
}

const ICONS = {
  policy: PolicyShield,
  seatbelt: AppleLogo,
  landlock: KernelLock,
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

export default function ExecutionLocks({ caption, interval = 3200 }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % LAYERS.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  const active = LAYERS[index];

  return (
    <figure className="not-prose my-7 space-y-3" ref={ref}>
      <div className="rounded-[3px] plate border border-white/10 bg-[#0a0a0a] p-4 font-mono text-[11px] leading-relaxed text-white/80 sm:p-5">
        {/* Clickable layer tabs with custom SVG icons */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="tablist" aria-label="Execution enforcement layers">
          {LAYERS.map((item, i) => {
            const on = i === index;
            const Icon = ICONS[item.id];
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setPlaying(false);
                  setIndex(i);
                }}
                className="flex items-center gap-2.5 rounded-[2px] border px-3 py-2 text-left transition-all duration-300"
                style={{
                  borderColor: on ? item.accent : "rgba(255,255,255,0.12)",
                  backgroundColor: on ? "rgba(255,255,255,0.05)" : "transparent",
                  opacity: on ? 1 : 0.62,
                }}
              >
                <Icon color={on ? item.accent : "#8a8a8a"} />
                <div className="min-w-0">
                  <div className="truncate font-semibold text-white">{item.label}</div>
                  <div className="truncate text-[9.5px]" style={{ color: on ? item.accent : "rgba(255,255,255,0.45)" }}>
                    {item.layer}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected layer details + live check outcomes */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-[2px] plate border border-white/10 bg-[#0d0d0d] p-3">
            <div className="text-[9.5px] uppercase tracking-wider text-white/40">Enforced rules</div>
            <ul className="mt-2 space-y-1 text-[10.5px] text-white/75">
              {active.rules.map((rule) => (
                <li key={rule} className="truncate">
                  <span style={{ color: active.accent }}>-</span> {rule}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[2px] plate border border-white/10 bg-[#0d0d0d] p-3">
            <div className="text-[9.5px] uppercase tracking-wider text-white/40">What happens at runtime</div>
            <ul className="mt-2 space-y-1.5 text-[10.5px]">
              {active.tests.map((test) => (
                <li key={test.target} className="flex items-center justify-between gap-2">
                  <span className="truncate text-white/75">{test.target}</span>
                  <span
                    className="shrink-0 font-semibold"
                    style={{ color: test.blocked ? GREEN : RED }}
                  >
                    {test.result}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-3.5 border-t border-white/10 pt-2.5 text-[11px] leading-snug text-white/65">
          {active.summary}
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
