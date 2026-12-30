"use client";

import { useEffect, useRef, useState } from "react";
import rough from "roughjs";

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const WIRE = "#cda059";
const IDLE_ALPHA = 0.34;

const EVENTS = [
  {
    seq: "01",
    name: "turn_started",
    detail: "turn: 2  ·  message_count: 6",
    accent: "#8ca0cc",
    fill: "#141826",
  },
  {
    seq: "02",
    name: "tool_execution_started",
    detail: 'tool: "read_file"  ·  path: "README.md"',
    accent: "#799e7c",
    fill: "#131c14",
  },
  {
    seq: "03",
    name: "usage",
    detail: "turn: 2  ·  in: 11,420  ·  out: 318",
    accent: "#cda059",
    fill: "#1f1a12",
  },
];

const draw = (rc, op, ...args) => {
  try {
    rc[op](...args);
  } catch (err) {
    console.warn("event sketch skipped", op, err?.message);
  }
};

function layout(width) {
  const narrow = width < 400;
  const padX = narrow ? 14 : 24;
  const railX = padX + 12;
  const cardX = railX + (narrow ? 24 : 32);
  const cardW = Math.min(360, Math.max(210, width - cardX - padX));
  const cardH = 54;
  const gap = 18;
  const top = 30;
  const rows = EVENTS.map((_, i) => top + i * (cardH + gap));
  const height = rows[rows.length - 1] + cardH + 22;
  const totalW = cardX + cardW - padX;
  const shift = Math.max(0, (width - totalW) / 2 - padX);
  return {
    narrow,
    railX: railX + shift,
    cardX: cardX + shift,
    cardW,
    cardH,
    rows,
    height,
  };
}

export default function EventStream({ caption }) {
  const ref = useRef(null);
  const canvasRef = useRef(null);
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
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % EVENTS.length), 2200);
    return () => clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const { railX, cardX, cardW, cardH, rows, height } = layout(width);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const rc = rough.canvas(canvas);

    const railTop = 18;
    const railBottom = rows[rows.length - 1] + cardH / 2 + 12;

    // Vertical stream rail on the left.
    ctx.globalAlpha = 0.55;
    draw(rc, "line", railX, railTop, railX, railBottom, {
      stroke: WIRE,
      roughness: 1.1,
      strokeWidth: 1.5,
      seed: 4,
    });
    draw(
      rc,
      "linearPath",
      [
        [railX - 5, railBottom - 7],
        [railX, railBottom],
        [railX + 5, railBottom - 7],
      ],
      { stroke: WIRE, roughness: 1, strokeWidth: 1.5, seed: 5 }
    );

    rows.forEach((y, i) => {
      const ev = EVENTS[i];
      const on = i === index;
      const midY = y + cardH / 2;

      ctx.globalAlpha = on ? 1 : IDLE_ALPHA;

      // Node dot on the stream rail + hand-drawn branch arrow to the card.
      draw(rc, "circle", railX, midY, on ? 9 : 7, {
        stroke: ev.accent,
        fill: on ? ev.accent : "#0d0d0d",
        fillStyle: "solid",
        roughness: 1,
        strokeWidth: 1.4,
        seed: 10 + i,
      });
      draw(rc, "line", railX + 6, midY, cardX - 6, midY, {
        stroke: on ? ev.accent : WIRE,
        roughness: 1,
        strokeWidth: on ? 1.8 : 1.1,
        seed: 20 + i,
      });
      draw(
        rc,
        "linearPath",
        [
          [cardX - 11, midY - 4],
          [cardX - 5, midY],
          [cardX - 11, midY + 4],
        ],
        {
          stroke: on ? ev.accent : WIRE,
          roughness: 1,
          strokeWidth: on ? 1.6 : 1.1,
          seed: 30 + i,
        }
      );

      // Hand-drawn event card.
      draw(rc, "rectangle", cardX, y, cardW, cardH, {
        stroke: on ? ev.accent : "#7a7a7a",
        fill: ev.fill,
        fillStyle: "solid",
        roughness: 1.15,
        strokeWidth: on ? 1.7 : 1.1,
        seed: 40 + i,
      });
    });

    ctx.globalAlpha = 1;
  }, [width, index]);

  const { narrow, railX, cardX, cardW, cardH, rows, height } = layout(width);

  return (
    <figure className="not-prose my-8 space-y-3">
      <div ref={ref} className="relative overflow-hidden rounded-[3px] plate border border-white/10 bg-[#0d0d0d]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ width: "100%", height: "auto", aspectRatio: `${width} / ${height}` }}
        />
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Example Symphony event stream: turn_started, tool_execution_started for README.md, and token usage"
        >
          <text
            x={railX}
            y={13}
            textAnchor="middle"
            fill={WIRE}
            fontFamily="Kalam, cursive"
            fontSize="11"
          >
            stream
          </text>
          {rows.map((y, i) => {
            const ev = EVENTS[i];
            const on = i === index;
            return (
              <g
                key={ev.name}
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
                <rect x={cardX} y={y} width={cardW} height={cardH} fill="transparent" />
                <text
                  x={cardX + 12}
                  y={y + 22}
                  fill={ev.accent}
                  fontFamily="Kalam, cursive"
                  fontSize={narrow ? 12.5 : 14}
                  fontWeight="700"
                >
                  {ev.seq} · {ev.name}
                </text>
                <text
                  x={cardX + 12}
                  y={y + 41}
                  fill={INK}
                  fontFamily="var(--font-ibm-mono), ui-monospace, monospace"
                  fontSize={narrow ? 9.5 : 10.5}
                  opacity={0.85}
                >
                  {ev.detail}
                </text>
              </g>
            );
          })}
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
