"use client";

import { useEffect, useRef, useState } from "react";
import rough from "roughjs";

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const WIRE = "#cda059";
const IDLE_ALPHA = 0.34;

// Exact 2026 calendar geometry (Mon = 0 .. Sun = 6)
const MONTHS = [
  {
    name: "JUL",
    tag: "start · Jul 10",
    firstWd: 2,
    days: 31,
    activeFrom: 10,
    activeTo: 31,
    accent: "#8ca0cc",
    fill: "#131724",
    lines: ["model calls,", "run loop,", "event stream"],
  },
  {
    name: "AUG",
    tag: "core",
    firstWd: 5,
    days: 31,
    activeFrom: 1,
    activeTo: 31,
    accent: "#8ca0cc",
    fill: "#131724",
    lines: ["tools, TUI,", "persistence,", "subagents"],
  },
  {
    name: "SEP",
    tag: "runtime",
    firstWd: 1,
    days: 30,
    activeFrom: 1,
    activeTo: 30,
    accent: "#9d7cf0",
    fill: "#171422",
    lines: ["compaction,", "add-ons,", "unattended runs"],
  },
  {
    name: "OCT",
    tag: "v0.0.1 PyPI",
    firstWd: 3,
    days: 31,
    activeFrom: 1,
    activeTo: 31,
    accent: "#cda059",
    fill: "#1e1911",
    lines: ["memory, stdio", "protocol, web,", "first PyPI"],
  },
  {
    name: "NOV",
    tag: "speed",
    firstWd: 6,
    days: 30,
    activeFrom: 1,
    activeTo: 30,
    accent: "#cda059",
    fill: "#1e1911",
    lines: ["prompt caching,", "HTTP pool,", "plugins & profiles"],
  },
  {
    name: "DEC",
    tag: "30 → 8",
    firstWd: 1,
    days: 31,
    activeFrom: 1,
    activeTo: 3,
    accent: "#799e7c",
    fill: "#131d15",
    lines: ["delete features,", "30 harness files", "become 8"],
  },
];

const draw = (rc, op, ...args) => {
  try {
    rc[op](...args);
  } catch (err) {
    console.warn("calendar sketch skipped", op, err?.message);
  }
};

function layout(width) {
  const single = width < 420;
  const cols = single ? 1 : 2;
  const padX = single ? 14 : 16;
  const top = 16;
  const colGap = 14;
  const rowGap = 16;
  const cardW = single ? width - padX * 2 : (width - padX * 2 - colGap) / 2;
  const cardH = 104;
  const cards = MONTHS.map((_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return {
      x: padX + col * (cardW + colGap),
      y: top + row * (cardH + rowGap),
      w: cardW,
      h: cardH,
    };
  });
  const totalRows = Math.ceil(MONTHS.length / cols);
  const height = top + totalRows * cardH + (totalRows - 1) * rowGap + 16;
  return { single, cols, cards, height };
}

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return inView;
}

export default function MonthCalendar({ caption, interval = 1900 }) {
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const inView = useInView(ref);
  const [width, setWidth] = useState(480);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth > 0) setWidth(Math.round(el.clientWidth));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % MONTHS.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const { single, cols, cards, height } = layout(width);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const rc = rough.canvas(canvas);

    // Subtle flow connectors between consecutive months.
    for (let i = 0; i < cards.length - 1; i++) {
      const a = cards[i];
      const b = cards[i + 1];
      const active = i === index || i + 1 === index;
      ctx.globalAlpha = active ? 0.85 : 0.2;
      const sameRow = !single && Math.floor(i / cols) === Math.floor((i + 1) / cols);
      if (sameRow) {
        const y = a.y + a.h / 2;
        draw(rc, "line", a.x + a.w + 2, y, b.x - 2, y, {
          stroke: active ? WIRE : DIM,
          roughness: 0.9,
          strokeWidth: active ? 1.5 : 1,
          seed: 90 + i,
        });
      }
    }

    cards.forEach((box, i) => {
      const m = MONTHS[i];
      const on = i === index;
      ctx.globalAlpha = on ? 1 : IDLE_ALPHA;

      // Calendar page frame
      draw(rc, "rectangle", box.x, box.y, box.w, box.h, {
        stroke: on ? m.accent : "#757575",
        fill: m.fill,
        fillStyle: "solid",
        roughness: 1.15,
        strokeWidth: on ? 1.7 : 1.1,
        seed: 10 + i,
      });

      // Header divider line
      draw(rc, "line", box.x + 2, box.y + 25, box.x + box.w - 2, box.y + 25, {
        stroke: on ? m.accent : "#666666",
        roughness: 0.9,
        strokeWidth: 1,
        seed: 30 + i,
      });

      // Two tiny spiral binder rings at the top edge
      [box.x + 26, box.x + box.w - 26].forEach((rx, rIdx) => {
        draw(rc, "line", rx, box.y - 4, rx, box.y + 5, {
          stroke: on ? INK : DIM,
          roughness: 0.8,
          strokeWidth: 1.4,
          seed: 50 + i * 2 + rIdx,
        });
      });

      // Mini 7-column day grid on the left side of the calendar page
      const gx = box.x + 11;
      const gy = box.y + 34;
      const cell = 6.2;
      const gap = 2.4;
      for (let d = 1; d <= m.days; d++) {
        const slot = m.firstWd + (d - 1);
        const c = slot % 7;
        const r = Math.floor(slot / 7);
        const dx = gx + c * (cell + gap);
        const dy = gy + r * (cell + gap);
        const inRange = d >= m.activeFrom && d <= m.activeTo;
        ctx.fillStyle = inRange ? m.accent : "#404040";
        ctx.globalAlpha = on ? (inRange ? 0.88 : 0.25) : inRange ? 0.34 : 0.14;
        ctx.fillRect(dx, dy, cell, cell);
      }
    });

    ctx.globalAlpha = 1;
  }, [width, index]);

  const { cards, height } = layout(width);

  return (
    <figure className="not-prose my-8 space-y-3">
      <div ref={ref} className="relative overflow-hidden rounded-[3px] border border-white/10 bg-[#0d0d0d]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ width: "100%", height: "auto", aspectRatio: `${width} / ${height}` }}
        />
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Six-month calendar view from July to December 2026 showing Symphony milestones each month"
        >
          {cards.map((box, i) => {
            const m = MONTHS[i];
            const on = i === index;
            const textX = box.x + 80;
            return (
              <g
                key={m.name}
                onClick={() => {
                  setPlaying(false);
                  setIndex(i);
                }}
                style={{
                  cursor: "pointer",
                  opacity: on ? 1 : IDLE_ALPHA,
                  transition: "opacity 300ms",
                }}
              >
                <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="transparent" />
                <text
                  x={box.x + 11}
                  y={box.y + 18}
                  fill={m.accent}
                  fontFamily="Kalam, cursive"
                  fontSize="13"
                  fontWeight="700"
                >
                  {m.name}
                </text>
                <text
                  x={box.x + box.w - 10}
                  y={box.y + 17}
                  textAnchor="end"
                  fill={DIM}
                  fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
                  fontSize="9"
                >
                  {m.tag}
                </text>
                {m.lines.map((line, lineIdx) => (
                  <text
                    key={lineIdx}
                    x={textX}
                    y={box.y + 46 + lineIdx * 16}
                    fill={INK}
                    fontFamily="Kalam, cursive"
                    fontSize="12.5"
                    opacity={0.9}
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
