"use client";

import { useEffect, useId, useRef, useState } from "react";
import rough from "roughjs";

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const HARNESS = "#799e7c";
const CLIENT = "#8ca0cc";
const WIRE = "#cda059";

const draw = (rc, op, ...args) => {
  try {
    rc[op](...args);
  } catch (err) {
    console.warn("device sketch skipped", op, err?.message);
  }
};

function device(rc, kind, x, y) {
  const o = { stroke: INK, roughness: 1.3, strokeWidth: 1.4 };
  if (kind === "terminal") {
    draw(rc, "rectangle", x, y, 150, 104, { ...o, fill: "#12160f", fillStyle: "solid" });
    draw(rc, "line", x, y + 20, x + 150, y + 20, o);
    [8, 18, 28].forEach((dx) => draw(rc, "circle", x + dx, y + 10, 5, { ...o, strokeWidth: 1 }));
    [34, 50, 66].forEach((dy, i) =>
      draw(rc, "line", x + 14, y + dy, x + 14 + (78 - i * 16), y + dy, { ...o, stroke: "#799e7c", strokeWidth: 1.2 })
    );
    draw(rc, "line", x + 14, y + 86, x + 26, y + 86, { ...o, stroke: WIRE, strokeWidth: 1.6 });
  } else if (kind === "editor") {
    draw(rc, "rectangle", x, y, 168, 112, { ...o, fill: "#10131a", fillStyle: "solid" });
    draw(rc, "line", x + 40, y, x + 40, y + 112, o);
    [16, 30, 44, 58, 72, 86, 100].forEach((dy) =>
      draw(rc, "line", x + 8, y + dy, x + 32, y + dy, { ...o, stroke: DIM, strokeWidth: 1 })
    );
    draw(rc, "rectangle", x + 52, y + 14, 34, 10, { ...o, stroke: CLIENT, strokeWidth: 1 });
    [40, 58, 76].forEach((dy, i) =>
      draw(rc, "line", x + 52, y + dy, x + 52 + (96 - i * 22), y + dy, { ...o, stroke: DIM, strokeWidth: 1.1 })
    );
  } else if (kind === "browser") {
    draw(rc, "rectangle", x, y, 176, 116, { ...o, fill: "#141210", fillStyle: "solid" });
    draw(rc, "line", x, y + 24, x + 176, y + 24, o);
    draw(rc, "rectangle", x + 46, y + 7, 118, 11, { ...o, strokeWidth: 1 });
    [12, 24, 36].forEach((dx) => draw(rc, "circle", x + dx, y + 12, 5, { ...o, strokeWidth: 1 }));
    draw(rc, "rectangle", x + 12, y + 38, 70, 64, { ...o, stroke: DIM, strokeWidth: 1 });
    [38, 54, 70, 86].forEach((dy, i) =>
      draw(rc, "line", x + 94, y + dy, x + 164 - (i % 2) * 24, y + dy, { ...o, stroke: DIM, strokeWidth: 1.1 })
    );
  } else {
    draw(rc, "rectangle", x + 30, y, 64, 122, { ...o, fill: "#141018", fillStyle: "solid" });
    draw(rc, "rectangle", x + 36, y + 16, 52, 86, { ...o, stroke: DIM, strokeWidth: 1 });
    [30, 46, 62, 78].forEach((dy, i) =>
      draw(rc, "line", x + 44, y + dy, x + 80 - (i % 2) * 12, y + dy, { ...o, stroke: DIM, strokeWidth: 1 })
    );
    draw(rc, "circle", x + 62, y + 112, 6, { ...o, strokeWidth: 1 });
    draw(rc, "line", x + 52, y + 6, x + 72, y + 6, { ...o, stroke: DIM, strokeWidth: 1.2 });
  }
}

function scene(rc, w) {
  const box = { stroke: INK, roughness: 1.1, strokeWidth: 1.5 };
  draw(rc, "rectangle", w / 2 - 150, 16, 300, 96, { ...box, fill: "#12160f", fillStyle: "hachure", hachureGap: 5 });
  const clientsX = Math.max(16, w / 2 - 274);
  draw(rc, "rectangle", clientsX, 236, 250, 214, { ...box, fill: "#10131a", fillStyle: "solid" });

  const wire = { stroke: WIRE, roughness: 1.2, strokeWidth: 1.3 };
  draw(rc, "line", w / 2, 112, w / 2, 236, wire);
  draw(rc, "line", w / 2 - 70, 168, w / 2 + 70, 168, wire);
  draw(rc, "line", w / 2 - 70, 168, w / 2 - 70, 236, wire);
  draw(rc, "line", w / 2 + 70, 168, w / 2 + 70, 236, wire);

  const wide = w >= 760;
  const cols = wide ? [w * 0.125, w * 0.375, w * 0.625, w * 0.875] : [w * 0.27, w * 0.73, w * 0.27, w * 0.73];
  const widths = [150, 168, 176, 124];
  ["terminal", "editor", "browser", "phone"].forEach((kind, i) => {
    const row = wide || i < 2 ? 0 : 1;
    const y = (i === 3 ? 492 : 500) + row * 190;
    device(rc, kind, cols[i] - widths[i] / 2, y);
    // Second row starts below the first row's caption, so the stem never crosses it.
    draw(rc, "line", cols[i], 450 + row * 206, cols[i], y, { stroke: DIM, roughness: 1.2, strokeWidth: 1.2 });
  });
}

const TEXT = [
  { y: 46, size: 16, weight: 700, color: HARNESS, value: "Symphony harness" },
  { y: 72, size: 12, color: DIM, value: "agent loop  ·  tools and sub-agents" },
  { y: 92, size: 12, color: DIM, value: "sessions  ·  memory  ·  guardrails  ·  events" },
  { y: 262, size: 15, weight: 700, color: CLIENT, value: "Clients", x: 149 },
  { y: 292, size: 12, color: INK, value: "UX and presentation", x: 149 },
  { y: 312, size: 12, color: INK, value: "the conversation", x: 149 },
  { y: 332, size: 12, color: INK, value: "approvals and questions", x: 149 },
  { y: 366, size: 12, color: WIRE, value: "event stream", x: 149 },
];

// index matches the device order: terminal, editor, browser, phone.
const LABELS = [
  { above: "terminal", below: "Symphony TUI", wide: 0.125 },
  { above: "editor", below: "Zed, via ACP", wide: 0.375 },
  { above: "browser", below: "Symphony Web", wide: 0.625 },
  { above: "phone", below: "mobile app", wide: 0.875 },
];

const HEIGHT = { wide: 700, narrow: 940 };

export default function DeviceFanout({ caption }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(640);
  const markerId = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(Math.round(el.clientWidth)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = ref.current?.querySelector("canvas");
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const height = width >= 560 ? HEIGHT.wide : HEIGHT.narrow;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    scene(rough.canvas(canvas), width);
  }, [width]);

  const clientsX = Math.max(16, width / 2 - 274);
  const wide = width >= 760;
  const height = wide ? HEIGHT.wide : HEIGHT.narrow;

  return (
    <figure className="not-prose my-8 space-y-3">
      <div ref={ref} className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0d]">
        <canvas aria-hidden="true" style={{ width: "100%", height: "auto", aspectRatio: `${width} / ${height}` }} />
        <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full" role="img" aria-label="The Symphony harness serving a terminal, an editor, a browser and a phone over one event stream">
          <defs>
            <marker id={markerId} markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill={WIRE} />
            </marker>
          </defs>
          <line x1={width / 2 - 150} y1="198" x2={width / 2 - 16} y2="198" stroke={WIRE} strokeWidth="1.4" />
          <line x1={width / 2 + 16} y1="198" x2={clientsX + 250} y2="198" stroke={WIRE} strokeWidth="1.4" markerEnd={`url(#${markerId})`} />
          {TEXT.map((t, i) => (
            <text
              key={i}
              x={t.x ? clientsX + 125 : width / 2}
              y={t.y}
              textAnchor="middle"
              fill={t.color}
              fontFamily="Kalam, cursive"
              fontSize={t.size}
              fontWeight={t.weight ?? 400}
            >
              {t.value}
            </text>
          ))}
          {LABELS.map((label, i) => {
            const row = !wide && i >= 2 ? 1 : 0;
            const x = wide ? width * label.wide : width * (i % 2 === 0 ? 0.27 : 0.73);
            return (
              <g key={label.below}>
                <text x={x} y={470 + row * 190} textAnchor="middle" fill={DIM} fontFamily="Kalam, cursive" fontSize="11">
                  {label.above}
                </text>
                <text x={x} y={628 + row * 190} textAnchor="middle" fill={INK} fontFamily="Kalam, cursive" fontSize="11">
                  {label.below}
                </text>
              </g>
            );
          })}
          <text x={width / 2} y="194" textAnchor="middle" fill={WIRE} fontFamily="Kalam, cursive" fontSize="13">
            events
          </text>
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
