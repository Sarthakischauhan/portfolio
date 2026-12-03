"use client";

import { useEffect, useRef, useState } from "react";
import rough from "roughjs";

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const HARNESS = "#799e7c";
const WIRE = "#cda059";
const HEIGHT = 340;

const draw = (rc, op, ...args) => {
  try {
    rc[op](...args);
  } catch (err) {
    console.warn("device sketch skipped", op, err?.message);
  }
};

// Each screen is drawn around (0, 0) at its natural size, then scaled into place.
const SCREENS = [
  {
    label: "a terminal",
    name: "Symphony TUI",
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
    label: "an editor",
    name: "Zed, via ACP",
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
    label: "a browser",
    name: "Symphony Web",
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
];

function setup(canvas, width) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = HEIGHT * ratio;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, HEIGHT);
  return ctx;
}

export default function DeviceFanout({ caption }) {
  const ref = useRef(null);
  const baseRef = useRef(null);
  const screenRef = useRef(null);
  const [width, setWidth] = useState(480);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(Math.round(el.clientWidth)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Cycle screens: fade out, swap, fade in. Reduced motion keeps the first screen.
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let swap;
    const timer = setInterval(() => {
      setVisible(false);
      swap = setTimeout(() => {
        setIndex((i) => (i + 1) % SCREENS.length);
        setVisible(true);
      }, 350);
    }, 2600);
    return () => {
      clearInterval(timer);
      clearTimeout(swap);
    };
  }, []);

  useEffect(() => {
    const canvas = baseRef.current;
    if (!canvas) return;
    setup(canvas, width);
    const rc = rough.canvas(canvas);
    const boxW = Math.min(300, width - 32);
    draw(rc, "rectangle", width / 2 - boxW / 2, 16, boxW, 76, {
      stroke: INK, roughness: 1.1, strokeWidth: 1.5, fill: "#12160f", fillStyle: "hachure", hachureGap: 5,
    });
    const wire = { stroke: WIRE, roughness: 1.2, strokeWidth: 1.4 };
    draw(rc, "line", width / 2, 92, width / 2, 140, wire);
    draw(rc, "linearPath", [[width / 2 - 7, 131], [width / 2, 141], [width / 2 + 7, 131]], wire);
  }, [width]);

  useEffect(() => {
    const canvas = screenRef.current;
    if (!canvas) return;
    const ctx = setup(canvas, width);
    const screen = SCREENS[index];
    const [w, h] = screen.size;
    const scale = Math.min(1.25, (width - 48) / w);
    ctx.translate(width / 2 - (w * scale) / 2, 156 + (134 - h * scale) / 2);
    ctx.scale(scale, scale);
    screen.paint(rough.canvas(canvas), { stroke: INK, roughness: 1.3, strokeWidth: 1.4 / scale });
  }, [width, index]);

  const screen = SCREENS[index];
  const canvasStyle = { width: "100%", height: "auto", aspectRatio: `${width} / ${HEIGHT}` };

  return (
    <figure className="not-prose my-8 space-y-3">
      <div ref={ref} className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0d]">
        <canvas ref={baseRef} aria-hidden="true" style={canvasStyle} />
        <canvas
          ref={screenRef}
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-300"
          style={{ ...canvasStyle, opacity: visible ? 1 : 0 }}
        />
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="One Symphony harness streaming events to a terminal, an editor and a browser in turn"
        >
          <text x={width / 2} y="48" textAnchor="middle" fill={HARNESS} fontFamily="Kalam, cursive" fontSize="16" fontWeight="700">
            Symphony harness
          </text>
          <text x={width / 2} y="72" textAnchor="middle" fill={DIM} fontFamily="Kalam, cursive" fontSize="12">
            same loop · same tools · same memory
          </text>
          <text x={width / 2 + 12} y="122" fill={WIRE} fontFamily="Kalam, cursive" fontSize="13">
            events
          </text>
          <text
            x={width / 2}
            y="316"
            textAnchor="middle"
            fill={INK}
            fontFamily="Kalam, cursive"
            fontSize="13"
            style={{ opacity: visible ? 1 : 0, transition: "opacity 300ms" }}
          >
            {`rendered in ${screen.label}: ${screen.name}`}
          </text>
        </svg>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">{caption}</figcaption>
      )}
    </figure>
  );
}
