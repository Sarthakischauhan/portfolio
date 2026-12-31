"use client";

import { useEffect, useRef, useState } from "react";
import rough from "roughjs";

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const HARNESS = "#799e7c";
const WIRE = "#cda059";

const IDLE_ALPHA = 0.22;

const draw = (rc, op, ...args) => {
  try {
    rc[op](...args);
  } catch (err) {
    console.warn("device sketch skipped", op, err?.message);
  }
};

// Each screen is drawn around (0, 0) at its natural size, then scaled into its slot.
const SCREENS = [
  {
    name: "TUI",
    size: [150, 104],
    paint(rc, o) {
      draw(rc, "rectangle", 0, 0, 150, 104, { ...o, fill: "#12160f", fillStyle: "solid" });
      draw(rc, "line", 0, 20, 150, 20, o);
      [8, 18, 28].forEach((dx) => draw(rc, "circle", dx, 10, 5, { ...o, strokeWidth: 1 }));
      [34, 50, 66].forEach((dy, i) =>
        draw(rc, "line", 14, dy, 14 + (78 - i * 16), dy, { ...o, stroke: HARNESS, strokeWidth: 1.2 })
      );
      draw(rc, "line", 14, 86, 26, 86, { ...o, stroke: WIRE, strokeWidth: 1.6 });
    },
  },
  {
    name: "Zed (ACP)",
    size: [168, 112],
    paint(rc, o) {
      draw(rc, "rectangle", 0, 0, 168, 112, { ...o, fill: "#10131a", fillStyle: "solid" });
      draw(rc, "line", 40, 0, 40, 112, o);
      [16, 30, 44, 58, 72, 86, 100].forEach((dy) => draw(rc, "line", 8, dy, 32, dy, { ...o, stroke: DIM, strokeWidth: 1 }));
      draw(rc, "rectangle", 52, 14, 34, 10, { ...o, stroke: "#8ca0cc", strokeWidth: 1 });
      [40, 58, 76].forEach((dy, i) => draw(rc, "line", 52, dy, 52 + (96 - i * 22), dy, { ...o, stroke: DIM, strokeWidth: 1.1 }));
    },
  },
  {
    name: "Web",
    size: [176, 116],
    paint(rc, o) {
      draw(rc, "rectangle", 0, 0, 176, 116, { ...o, fill: "#141210", fillStyle: "solid" });
      draw(rc, "line", 0, 24, 176, 24, o);
      draw(rc, "rectangle", 46, 7, 118, 11, { ...o, strokeWidth: 1 });
      [12, 24, 36].forEach((dx) => draw(rc, "circle", dx, 12, 5, { ...o, strokeWidth: 1 }));
      draw(rc, "rectangle", 12, 38, 70, 64, { ...o, stroke: DIM, strokeWidth: 1 });
      [38, 54, 70, 86].forEach((dy, i) => draw(rc, "line", 94, dy, 164 - (i % 2) * 24, dy, { ...o, stroke: DIM, strokeWidth: 1.1 }));
    },
  },
  {
    name: "Mobile",
    size: [70, 116],
    paint(rc, o) {
      draw(rc, "rectangle", 0, 0, 70, 116, { ...o, fill: "#141018", fillStyle: "solid" });
      draw(rc, "rectangle", 6, 14, 58, 84, { ...o, stroke: DIM, strokeWidth: 1 });
      [26, 40, 54, 68].forEach((dy, i) => draw(rc, "line", 13, dy, 57 - (i % 2) * 14, dy, { ...o, stroke: DIM, strokeWidth: 1 }));
      draw(rc, "line", 26, 7, 44, 7, { ...o, stroke: DIM, strokeWidth: 1.2 });
      draw(rc, "circle", 35, 107, 7, { ...o, strokeWidth: 1 });
    },
  },
];

// Vertical stack: harness on the left, a spine of events, one row per screen.
const ROW = 72; // row pitch
const TOP = 18; // first row top
const SCALE = 0.5; // screens drawn at half size so the tallest (116) is 58px
const LABEL_W = 84; // room for the longest name, "Zed (ACP)"

// The whole drawing is centred in the frame so neither side is left empty.
function layout(width) {
  const narrow = width < 420;
  const harnessW = narrow ? 100 : 140;
  const toSpine = narrow ? 18 : 30;
  const toDevice = narrow ? 22 : 30;
  const content = harnessW + toSpine + toDevice + 176 * SCALE + 14 + LABEL_W;
  const left = Math.max(12, (width - content) / 2);
  const harness = { x: left, y: TOP + ROW * 2 - 32, w: harnessW, h: 64 };
  const spineX = harness.x + harness.w + toSpine;
  const deviceX = spineX + toDevice;
  const rows = SCREENS.map((_, i) => TOP + ROW * i + ROW / 2);
  const height = TOP * 2 + ROW * SCREENS.length;
  return { narrow, harness, spineX, deviceX, rows, height };
}

export default function DeviceFanout({ caption }) {
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const [width, setWidth] = useState(720);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(Math.round(el.clientWidth)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SCREENS.length), 2200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const { harness, spineX, deviceX, rows, height: HEIGHT } = layout(width);
    canvas.width = width * ratio;
    canvas.height = HEIGHT * ratio;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, HEIGHT);
    const rc = rough.canvas(canvas);

    // Fixed seeds keep the strokes still while the highlight moves.
    draw(rc, "rectangle", harness.x, harness.y, harness.w, harness.h, {
      stroke: INK, roughness: 1.1, strokeWidth: 1.5, fill: "#12160f", fillStyle: "hachure", hachureGap: 5, seed: 3,
    });
    const midY = harness.y + harness.h / 2;
    const base = { stroke: WIRE, roughness: 1, seed: 5 };
    draw(rc, "line", harness.x + harness.w, midY, spineX, midY, { ...base, strokeWidth: 1.6 });
    ctx.globalAlpha = IDLE_ALPHA;
    draw(rc, "line", spineX, rows[0], spineX, rows[rows.length - 1], { ...base, strokeWidth: 1.2, seed: 6 });

    rows.forEach((y, i) => {
      const on = i === index;
      ctx.globalAlpha = on ? 1 : IDLE_ALPHA;
      const wire = { stroke: WIRE, roughness: 1, strokeWidth: on ? 2 : 1.2, seed: 11 + i };
      if (on) draw(rc, "line", spineX, midY, spineX, y, { ...wire, seed: 7 });
      draw(rc, "line", spineX, y, deviceX - 6, y, wire);
      draw(rc, "linearPath", [[deviceX - 13, y - 5], [deviceX - 5, y], [deviceX - 13, y + 5]], wire);

      const [w, h] = SCREENS[i].size;
      ctx.save();
      ctx.translate(deviceX, y - (h * SCALE) / 2);
      ctx.scale(SCALE, SCALE);
      SCREENS[i].paint(rc, { stroke: INK, roughness: 1.2, strokeWidth: 1.4 / SCALE, seed: 21 + i });
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  }, [width, index]);

  const { narrow, harness, deviceX, rows, height: HEIGHT } = layout(width);
  const labelX = deviceX + 176 * SCALE + 14;
  const midY = harness.y + harness.h / 2;

  return (
    <figure className="not-prose my-8 space-y-3">
      <div ref={ref} className="relative overflow-hidden rounded-[3px] plate border border-white/10 bg-[#0d0d0d]">
        <canvas ref={canvasRef} aria-hidden="true" style={{ width: "100%", height: "auto", aspectRatio: `${width} / ${HEIGHT}` }} />
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="One Symphony harness streaming the same events to a terminal UI, Zed over ACP, the web and mobile"
        >
          <text x={harness.x + harness.w / 2} y={midY - 4} textAnchor="middle" fill={HARNESS} fontFamily="Kalam, cursive" fontSize={narrow ? 13 : 15} fontWeight="700">
            Symphony
          </text>
          <text x={harness.x + harness.w / 2} y={midY + 15} textAnchor="middle" fill={DIM} fontFamily="Kalam, cursive" fontSize={narrow ? 10 : 11}>
            one event stream
          </text>
          <text x={harness.x + harness.w + 4} y={midY - 8} fill={WIRE} fontFamily="Kalam, cursive" fontSize="11">
            events
          </text>
          {rows.map((y, i) => (
            <text
              key={SCREENS[i].name}
              x={labelX}
              y={y + 5}
              fill={INK}
              fontFamily="Kalam, cursive"
              fontSize={narrow ? 12 : 14}
              style={{ opacity: i === index ? 1 : IDLE_ALPHA, transition: "opacity 300ms" }}
            >
              {SCREENS[i].name}
            </text>
          ))}
        </svg>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-ink/60">{caption}</figcaption>
      )}
    </figure>
  );
}
