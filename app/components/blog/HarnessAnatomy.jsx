"use client";

import { useEffect, useRef, useState } from "react";

const GREEN = "#799e7c";
const BLUE = "#8ca0cc";
const AMBER = "#cda059";
const TEAL = "#5a9a95";

const PHASES = [
  { id: "context", label: "1. assemble context" },
  { id: "model", label: "2. model reasons" },
  { id: "tools", label: "3. tools act on world" },
];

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

// Custom monochrome/muted SVG provider logos (compact geometric marks)
function OpenAIMark({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`} stroke={BLUE} strokeWidth="1.25" fill="none">
      <circle cx="7" cy="4" r="3" />
      <circle cx="10" cy="6" r="3" />
      <circle cx="10" cy="9.5" r="3" />
      <circle cx="7" cy="11.5" r="3" />
      <circle cx="4" cy="9.5" r="3" />
      <circle cx="4" cy="6" r="3" />
    </g>
  );
}

function AnthropicMark({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`} fill="none" stroke={AMBER} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 13 L6.2 2 L10.4 13" />
      <path d="M3.6 9.5 H8.8" />
      <path d="M10.5 2 L14.5 13" />
    </g>
  );
}

function GeminiMark({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`} fill={TEAL}>
      <path d="M7.5 1 C7.8 5.2 9.8 7.2 14 7.5 C9.8 7.8 7.8 9.8 7.5 14 C7.2 9.8 5.2 7.8 1 7.5 C5.2 7.2 7.2 5.2 7.5 1 Z" />
    </g>
  );
}

function XAIMark({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`} stroke="#EDEDED" strokeWidth="1.5" strokeLinecap="round">
      <path d="M3 13 L12 2" />
      <path d="M3 3 L6.5 7.2" />
      <path d="M8.8 9.8 L12 13" />
    </g>
  );
}

export default function HarnessAnatomy({ caption, interval = 2000 }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % PHASES.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  const active = PHASES[index].id;

  return (
    <figure className="not-prose my-8 space-y-3" ref={ref}>
      <div
        onClick={() => {
          setPlaying(false);
          setIndex((i) => (i + 1) % PHASES.length);
        }}
        className="cursor-pointer rounded-[3px] plate border border-white/10 bg-[#0d0d0d] p-4 sm:p-5"
      >
        <svg
          viewBox="0 0 460 218"
          className="h-auto w-full"
          role="img"
          aria-label="Harness anatomy: Context stack, swappable Model providers, and Tools interacting with the Workspace"
        >
          {/* Outer Harness frame */}
          <rect
            x="6"
            y="8"
            width="448"
            height="154"
            rx="4"
            fill="#0a0a0a"
            stroke="rgba(255,255,255,0.14)"
            strokeDasharray="4 4"
          />
          <text
            x="16"
            y="24"
            fill="rgba(255,255,255,0.42)"
            fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
            fontSize="9"
            letterSpacing="0.08em"
          >
            HARNESS RUNTIME
          </text>
          <text
            x="444"
            y="24"
            textAnchor="end"
            fill={AMBER}
            fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
            fontSize="9"
          >
            {PHASES[index].label}
          </text>

          {/* 1. CONTEXT CARD */}
          <g
            opacity={active === "context" ? 1 : 0.45}
            style={{ transition: "opacity 350ms" }}
          >
            <rect
              x="18"
              y="36"
              width="126"
              height="112"
              rx="3"
              fill="#111918"
              stroke={active === "context" ? TEAL : "rgba(255,255,255,0.18)"}
              strokeWidth={active === "context" ? "1.5" : "1"}
            />
            <text
              x="28"
              y="52"
              fill={TEAL}
              fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
              fontSize="10"
              fontWeight="600"
            >
              Context
            </text>

            {/* Prompt doc SVG */}
            <g transform="translate(28, 62)">
              <rect x="0" y="0" width="13" height="15" rx="1.5" fill="none" stroke="#EDEDED" strokeWidth="1.1" />
              <line x1="3" y1="4.5" x2="10" y2="4.5" stroke={TEAL} strokeWidth="1.1" />
              <line x1="3" y1="8" x2="10" y2="8" stroke="rgba(255,255,255,0.55)" strokeWidth="1.1" />
              <line x1="3" y1="11.5" x2="7.5" y2="11.5" stroke="rgba(255,255,255,0.55)" strokeWidth="1.1" />
              <text x="20" y="11" fill="#d4d4d4" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
                prompt + schemas
              </text>
            </g>

            {/* Short-term turns SVG */}
            <g transform="translate(28, 88)">
              <rect x="0" y="2" width="13" height="9" rx="2" fill="none" stroke="#EDEDED" strokeWidth="1.1" />
              <path d="M4 11 L3 14 L7 11" fill="none" stroke="#EDEDED" strokeWidth="1.1" />
              <text x="20" y="10" fill="#d4d4d4" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
                short-term turns
              </text>
            </g>

            {/* Database cylinder SVG */}
            <g transform="translate(28, 113)">
              <ellipse cx="6.5" cy="3.5" rx="6" ry="2.5" fill="none" stroke={TEAL} strokeWidth="1.1" />
              <path d="M0.5 3.5 V12.5 C0.5 13.9 12.5 13.9 12.5 12.5 V3.5" fill="none" stroke={TEAL} strokeWidth="1.1" />
              <path d="M0.5 8 C0.5 9.4 12.5 9.4 12.5 8" fill="none" stroke={TEAL} strokeWidth="0.9" opacity="0.7" />
              <text x="20" y="11" fill="#d4d4d4" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
                long-term DB
              </text>
            </g>
          </g>

          {/* Arrow Context -> Model */}
          <path
            d="M 146 92 H 166"
            stroke={active === "context" || active === "model" ? AMBER : "rgba(255,255,255,0.25)"}
            strokeWidth="1.5"
            markerEnd="url(#ha-arrow)"
          />

          {/* 2. MODEL CARD (with SVG provider logos) */}
          <g
            opacity={active === "model" ? 1 : 0.45}
            style={{ transition: "opacity 350ms" }}
          >
            <rect
              x="169"
              y="36"
              width="122"
              height="112"
              rx="3"
              fill="#121521"
              stroke={active === "model" ? BLUE : "rgba(255,255,255,0.18)"}
              strokeWidth={active === "model" ? "1.5" : "1"}
            />
            <text
              x="179"
              y="52"
              fill={BLUE}
              fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
              fontSize="10"
              fontWeight="600"
            >
              Model
            </text>
            <text
              x="179"
              y="67"
              fill="rgba(255,255,255,0.55)"
              fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
              fontSize="9"
            >
              swappable engine
            </text>

            {/* 4 crisp SVG provider marks in a 2x2 grid */}
            <rect x="180" y="77" width="46" height="28" rx="2.5" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" />
            <OpenAIMark x="196" y="83" />

            <rect x="234" y="77" width="46" height="28" rx="2.5" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" />
            <AnthropicMark x="249" y="83" />

            <rect x="180" y="111" width="46" height="28" rx="2.5" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" />
            <GeminiMark x="196" y="117" />

            <rect x="234" y="111" width="46" height="28" rx="2.5" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.1)" />
            <XAIMark x="250" y="117" />
          </g>

          {/* Arrow Model -> Tools */}
          <path
            d="M 293 92 H 313"
            stroke={active === "model" || active === "tools" ? AMBER : "rgba(255,255,255,0.25)"}
            strokeWidth="1.5"
            markerEnd="url(#ha-arrow)"
          />

          {/* 3. TOOLS CARD */}
          <g
            opacity={active === "tools" ? 1 : 0.45}
            style={{ transition: "opacity 350ms" }}
          >
            <rect
              x="316"
              y="36"
              width="126"
              height="112"
              rx="3"
              fill="#191610"
              stroke={active === "tools" ? AMBER : "rgba(255,255,255,0.18)"}
              strokeWidth={active === "tools" ? "1.5" : "1"}
            />
            <text
              x="326"
              y="52"
              fill={AMBER}
              fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
              fontSize="10"
              fontWeight="600"
            >
              Tools
            </text>

            {/* File/Media read icon */}
            <g transform="translate(326, 62)">
              <path d="M1 1 H9 L12.5 4.5 V14 H1 Z" fill="none" stroke="#EDEDED" strokeWidth="1.1" />
              <circle cx="5" cy="8.5" r="1.3" fill={AMBER} />
              <path d="M2.5 12.5 L6 9.8 L10.5 12.5" fill="none" stroke={AMBER} strokeWidth="1" />
              <text x="20" y="11" fill="#d4d4d4" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
                files · media
              </text>
            </g>

            {/* Terminal shell icon */}
            <g transform="translate(326, 88)">
              <rect x="0" y="1" width="13" height="11" rx="1.5" fill="none" stroke="#EDEDED" strokeWidth="1.1" />
              <path d="M3 4.5 L5.5 6.8 L3 9" fill="none" stroke={AMBER} strokeWidth="1.1" strokeLinecap="round" />
              <line x1="6.8" y1="9" x2="10" y2="9" stroke={AMBER} strokeWidth="1.1" />
              <text x="20" y="10" fill="#d4d4d4" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
                shell · tests
              </text>
            </g>

            {/* Web globe icon */}
            <g transform="translate(326, 113)">
              <circle cx="6.5" cy="7.5" r="6" fill="none" stroke={AMBER} strokeWidth="1.1" />
              <ellipse cx="6.5" cy="7.5" rx="2.7" ry="6" fill="none" stroke={AMBER} strokeWidth="0.9" />
              <line x1="0.5" y1="7.5" x2="12.5" y2="7.5" stroke={AMBER} strokeWidth="0.9" />
              <text x="20" y="11" fill="#d4d4d4" fontFamily="var(--font-ibm-mono), monospace" fontSize="9.5">
                web · subagents
              </text>
            </g>
          </g>

          {/* Return loop from Tools -> Context */}
          <path
            d="M 379 148 V 172 H 81 V 150"
            fill="none"
            stroke={active === "tools" ? GREEN : "rgba(255,255,255,0.22)"}
            strokeWidth="1.35"
            strokeDasharray="3 3"
            markerEnd="url(#ha-arrow-green)"
          />
          <text
            x="230"
            y="184"
            textAnchor="middle"
            fill="rgba(255,255,255,0.5)"
            fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
            fontSize="9"
          >
            tool results + events loop back into context
          </text>

          {/* Bottom Workspace bar */}
          <rect
            x="270"
            y="194"
            width="172"
            height="20"
            rx="2.5"
            fill="#111611"
            stroke="rgba(121, 158, 124, 0.35)"
          />
          <text
            x="356"
            y="207"
            textAnchor="middle"
            fill={GREEN}
            fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
            fontSize="9"
          >
            Workspace · Files · Network
          </text>
          <path
            d="M 398 148 V 192"
            stroke={active === "tools" ? GREEN : "rgba(255,255,255,0.2)"}
            strokeWidth="1.2"
          />

          <defs>
            <marker id="ha-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill={AMBER} />
            </marker>
            <marker id="ha-arrow-green" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill={GREEN} />
            </marker>
          </defs>
        </svg>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-ink/60">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
