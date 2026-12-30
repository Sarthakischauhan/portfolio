"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

const STATUSES = [
  "Tinkering with voice interfaces",
  "Shaving the pause before Osmo replies",
  "Teaching agents what to remember",
  "Reading more about KV caches",
];

// One character is one pixel: # body, t tail, a and b are the two leg pairs
const DOG = [
  "...............##..",
  "t.............####.",
  "t.............#.###",
  ".t...........######",
  ".#################.",
  "..#############....",
  "..#############....",
  "..a.b......a.b.....",
  "..a.b......a.b.....",
];

const pixels = (kind) =>
  DOG.flatMap((row, y) =>
    Array.from(row).flatMap((c, x) => (c === kind ? [`M${x} ${y}h1v1h-1z`] : []))
  ).join("");

export default function StatusDog() {
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const next = () => {
    setIndex((i) => (i + 1) % STATUSES.length);
    setRunning(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRunning(false), 640);
  };

  return (
    <button
      type="button"
      onClick={next}
      data-running={running}
      className="status-dog group -my-1.5 flex min-h-11 items-center gap-2.5 text-left text-ink/65 transition-colors hover:text-ink"
    >
      <svg viewBox="0 0 19 9" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true" className="dog h-[18px] w-[38px] shrink-0 text-ink">
        <path d={pixels("#")} />
        <path className="dog-tail" d={pixels("t")} />
        <path className="dog-legs-a" d={pixels("a")} />
        <path className="dog-legs-b" d={pixels("b")} />
      </svg>
      <span aria-live="polite">
        <span key={index} className="swap-in inline-block">
          {STATUSES[index]}
        </span>
      </span>
      <RefreshCw
        aria-hidden="true"
        className="h-3 w-3 shrink-0 text-ink/45 transition-transform duration-500 ease-[var(--ease-out)]"
        style={{ transform: `rotate(${index * 180}deg)` }}
      />
      <span className="sr-only">Show another status</span>
    </button>
  );
}
