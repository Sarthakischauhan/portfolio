"use client";

import { useEffect, useRef, useState } from "react";
import rough from "roughjs";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const FAINT = "#525252";
const GOLD = "#cda059";
const SAGE = "#799e7c";
const BLUE = "#8ca0cc";
const ROSE = "#db6767";
const TERR = "#d08a61";
const TEAL = "#5a9a95";
const IDLE = 0.22;
const SEED = 7;

const safe = (rc, op, ...args) => {
  try {
    rc[op](...args);
  } catch (err) {
    console.warn("sketch skipped", op, err?.message);
  }
};

const PALETTES = {
  ink: { stroke: INK, fill: "#141414" },
  gold: { stroke: GOLD, fill: "#1d180f" },
  sage: { stroke: SAGE, fill: "#121a13" },
  blue: { stroke: BLUE, fill: "#12161f" },
  rose: { stroke: ROSE, fill: "#1c1212" },
  terr: { stroke: TERR, fill: "#1c1510" },
  teal: { stroke: TEAL, fill: "#101918" },
};

const lighten = (hex, amount) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (shift) => Math.min(255, ((n >> shift) & 255) + amount);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
};

export const glyphs = {
  model(rc, x, y, s, color = BLUE) {
    const r = s * 0.34;
    safe(rc, "circle", x, y, r * 2, { stroke: color, roughness: 1.1, strokeWidth: 1.4, seed: SEED });
    safe(rc, "circle", x, y, r * 1.15, { stroke: color, roughness: 0.9, strokeWidth: 1, seed: SEED + 1 });
    safe(rc, "line", x - r * 1.35, y, x + r * 1.35, y, { stroke: color, roughness: 0.8, strokeWidth: 1, seed: SEED });
    safe(rc, "line", x, y - r * 1.35, x, y + r * 1.35, { stroke: color, roughness: 0.8, strokeWidth: 1, seed: SEED + 2 });
  },
  database(rc, x, y, s, color = TEAL) {
    const w = s * 0.62;
    const h = s * 0.72;
    const ry = h * 0.16;
    safe(rc, "ellipse", x, y - h / 2 + ry, w, ry * 2, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "line", x - w / 2, y - h / 2 + ry, x - w / 2, y + h / 2 - ry, { stroke: color, roughness: 0.7, strokeWidth: 1.3, seed: SEED });
    safe(rc, "line", x + w / 2, y - h / 2 + ry, x + w / 2, y + h / 2 - ry, { stroke: color, roughness: 0.7, strokeWidth: 1.3, seed: SEED + 1 });
    safe(rc, "ellipse", x, y + h / 2 - ry, w, ry * 2, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED + 2 });
    safe(rc, "ellipse", x, y - h * 0.06, w, ry * 1.6, { stroke: color, roughness: 1.1, strokeWidth: 1, seed: SEED + 3 });
  },
  document(rc, x, y, s, color = GOLD) {
    const w = s * 0.5;
    const h = s * 0.66;
    safe(rc, "rectangle", x - w / 2, y - h / 2, w, h, { stroke: color, roughness: 1.1, strokeWidth: 1.3, seed: SEED });
    for (let i = -1; i <= 1; i++) {
      safe(rc, "line", x - w * 0.28, y + i * h * 0.16, x + w * 0.28, y + i * h * 0.16, {
        stroke: color, roughness: 0.8, strokeWidth: 0.9, seed: SEED + i + 4,
      });
    }
  },
  note(rc, x, y, s, color = GOLD) {
    const w = s * 0.58;
    const h = s * 0.5;
    safe(rc, "rectangle", x - w / 2, y - h / 2, w, h, { stroke: color, roughness: 1.3, strokeWidth: 1.2, seed: SEED + 5 });
    safe(rc, "line", x - w * 0.25, y - h * 0.08, x + w * 0.22, y - h * 0.08, { stroke: color, roughness: 0.9, strokeWidth: 0.9, seed: SEED });
    safe(rc, "line", x - w * 0.25, y + h * 0.14, x + w * 0.08, y + h * 0.14, { stroke: color, roughness: 0.9, strokeWidth: 0.9, seed: SEED + 1 });
  },
  folder(rc, x, y, s, color = TERR) {
    const w = s * 0.66;
    const h = s * 0.46;
    safe(rc, "rectangle", x - w / 2, y - h / 2 + 4, w, h, { stroke: color, roughness: 1.1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "polygon", [[x - w / 2, y - h / 2 + 4], [x - w / 2, y - h / 2 - 2], [x - w * 0.08, y - h / 2 - 2], [x, y - h / 2 + 4]], {
      stroke: color, roughness: 1, strokeWidth: 1.2, seed: SEED + 2,
    });
  },
  terminal(rc, x, y, s, color = SAGE) {
    const w = s * 0.62;
    const h = s * 0.46;
    safe(rc, "rectangle", x - w / 2, y - h / 2, w, h, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "line", x - w * 0.28, y + h * 0.02, x - w * 0.12, y + h * 0.2, { stroke: color, roughness: 0.5, strokeWidth: 1.5, seed: SEED });
    safe(rc, "line", x - w * 0.12, y + h * 0.2, x + w * 0.08, y - h * 0.16, { stroke: color, roughness: 0.5, strokeWidth: 1.5, seed: SEED + 1 });
  },
  shield(rc, x, y, s, color = ROSE) {
    const w = s * 0.46;
    const h = s * 0.58;
    safe(rc, "polygon", [
      [x, y - h / 2], [x + w / 2, y - h * 0.28], [x + w * 0.42, y + h * 0.05],
      [x, y + h / 2], [x - w * 0.42, y + h * 0.05], [x - w / 2, y - h * 0.28],
    ], { stroke: color, roughness: 1.1, strokeWidth: 1.3, seed: SEED });
  },
  key(rc, x, y, s, color = GOLD) {
    safe(rc, "circle", x - s * 0.12, y, s * 0.26, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "line", x, y, x + s * 0.3, y, { stroke: color, roughness: 0.6, strokeWidth: 1.4, seed: SEED });
    safe(rc, "line", x + s * 0.16, y, x + s * 0.16, y + s * 0.1, { stroke: color, roughness: 0.6, strokeWidth: 1.2, seed: SEED + 1 });
    safe(rc, "line", x + s * 0.26, y, x + s * 0.26, y + s * 0.1, { stroke: color, roughness: 0.6, strokeWidth: 1.2, seed: SEED + 2 });
  },
  lock(rc, x, y, s, color = ROSE) {
    const w = s * 0.4;
    const h = s * 0.32;
    safe(rc, "rectangle", x - w / 2, y - h * 0.15, w, h, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "arc", x, y - h * 0.15, w * 0.62, h * 0.95, Math.PI, 0, false, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED + 1 });
    safe(rc, "circle", x, y + h * 0.02, s * 0.06, { stroke: color, fill: color, fillStyle: "solid", roughness: 0.6, strokeWidth: 1, seed: SEED });
  },
  person(rc, x, y, s, color = INK) {
    safe(rc, "circle", x, y - s * 0.16, s * 0.22, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "arc", x, y + s * 0.34, s * 0.46, s * 0.42, Math.PI * 1.15, Math.PI * 1.85, false, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED + 1 });
  },
  window(rc, x, y, s, color = INK) {
    const w = s * 0.66;
    const h = s * 0.5;
    safe(rc, "rectangle", x - w / 2, y - h / 2, w, h, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "line", x - w / 2, y - h / 2 + h * 0.26, x + w / 2, y - h / 2 + h * 0.26, { stroke: color, roughness: 0.7, strokeWidth: 1, seed: SEED });
    safe(rc, "circle", x - w * 0.32, y - h / 2 + h * 0.13, 3.2, { stroke: color, fill: color, fillStyle: "solid", roughness: 0.4, strokeWidth: 0.6, seed: SEED });
  },
  phone(rc, x, y, s, color = INK) {
    const w = s * 0.36;
    const h = s * 0.62;
    safe(rc, "rectangle", x - w / 2, y - h / 2, w, h, { stroke: color, roughness: 1.1, strokeWidth: 1.3, seed: SEED });
    safe(rc, "line", x - w * 0.2, y + h * 0.34, x + w * 0.2, y + h * 0.34, { stroke: color, roughness: 0.6, strokeWidth: 1.1, seed: SEED });
  },
  chat(rc, x, y, s, color = BLUE) {
    const w = s * 0.6;
    const h = s * 0.42;
    safe(rc, "rectangle", x - w / 2, y - h / 2 - 2, w, h, { stroke: color, roughness: 1.2, strokeWidth: 1.3, seed: SEED });
    safe(rc, "polygon", [[x - w * 0.1, y + h / 2 - 2], [x + w * 0.05, y + h / 2 - 2], [x - w * 0.18, y + h / 2 + s * 0.12]], {
      stroke: color, roughness: 1, strokeWidth: 1.2, seed: SEED + 1,
    });
  },
  cycle(rc, x, y, s, color = SAGE) {
    safe(rc, "arc", x, y, s * 0.46, s * 0.46, Math.PI * 0.3, Math.PI * 1.85, true, { stroke: color, roughness: 0.8, strokeWidth: 1.6, seed: SEED });
    const ax = x + Math.cos(0.3 * Math.PI) * s * 0.23;
    const ay = y + Math.sin(0.3 * Math.PI) * s * 0.23;
    safe(rc, "line", ax, ay, ax - s * 0.1, ay - s * 0.02, { stroke: color, roughness: 0.4, strokeWidth: 1.5, seed: SEED + 1 });
    safe(rc, "line", ax, ay, ax + s * 0.01, ay - s * 0.1, { stroke: color, roughness: 0.4, strokeWidth: 1.5, seed: SEED + 2 });
  },
  gear(rc, x, y, s, color = DIM) {
    safe(rc, "circle", x, y, s * 0.2, { stroke: color, roughness: 0.8, strokeWidth: 1.4, seed: SEED });
    safe(rc, "circle", x, y, s * 0.08, { stroke: color, roughness: 0.6, strokeWidth: 1.2, seed: SEED + 1 });
    const teeth = 8;
    for (let i = 0; i < teeth; i++) {
      const a = (Math.PI * 2 * i) / teeth;
      safe(rc, "line", x + Math.cos(a) * s * 0.12, y + Math.sin(a) * s * 0.12, x + Math.cos(a) * s * 0.25, y + Math.sin(a) * s * 0.25, {
        stroke: color, roughness: 0.4, strokeWidth: 2.4, seed: SEED + i,
      });
    }
  },
  stack(rc, x, y, s, color = GOLD) {
    for (let i = 0; i < 3; i++) {
      safe(rc, "rectangle", x - s * 0.3 + i * 3, y - s * 0.26 + i * s * 0.16, s * 0.56, s * 0.16, {
        stroke: color, roughness: 1, strokeWidth: 1.1, seed: SEED + i,
      });
    }
  },
  branch(rc, x, y, s, color = SAGE) {
    safe(rc, "line", x - s * 0.26, y + s * 0.16, x + s * 0.26, y + s * 0.16, { stroke: color, roughness: 0.7, strokeWidth: 1.4, seed: SEED });
    safe(rc, "line", x - s * 0.04, y + s * 0.16, x - s * 0.04, y - s * 0.16, { stroke: color, roughness: 0.7, strokeWidth: 1.4, seed: SEED + 1 });
    safe(rc, "line", x - s * 0.04, y - s * 0.16, x + s * 0.26, y - s * 0.16, { stroke: color, roughness: 0.7, strokeWidth: 1.4, seed: SEED + 2 });
    safe(rc, "circle", x - s * 0.26, y + s * 0.16, 6, { stroke: color, roughness: 0.8, strokeWidth: 1.2, seed: SEED });
    safe(rc, "circle", x + s * 0.26, y - s * 0.16, 6, { stroke: color, roughness: 0.8, strokeWidth: 1.2, seed: SEED + 1 });
    safe(rc, "circle", x + s * 0.26, y + s * 0.16, 6, { stroke: color, roughness: 0.8, strokeWidth: 1.2, seed: SEED + 2 });
  },
  magnify(rc, x, y, s, color = BLUE) {
    safe(rc, "circle", x - s * 0.05, y - s * 0.05, s * 0.36, { stroke: color, roughness: 1, strokeWidth: 1.4, seed: SEED });
    safe(rc, "line", x + s * 0.1, y + s * 0.1, x + s * 0.28, y + s * 0.28, { stroke: color, roughness: 0.5, strokeWidth: 1.8, seed: SEED });
  },
  check(rc, x, y, s, color = SAGE) {
    safe(rc, "line", x - s * 0.2, y, x - s * 0.05, y + s * 0.16, { stroke: color, roughness: 0.6, strokeWidth: 2, seed: SEED });
    safe(rc, "line", x - s * 0.05, y + s * 0.16, x + s * 0.22, y - s * 0.16, { stroke: color, roughness: 0.6, strokeWidth: 2, seed: SEED + 1 });
  },
  cross(rc, x, y, s, color = ROSE) {
    safe(rc, "line", x - s * 0.16, y - s * 0.16, x + s * 0.16, y + s * 0.16, { stroke: color, roughness: 0.6, strokeWidth: 2, seed: SEED });
    safe(rc, "line", x + s * 0.16, y - s * 0.16, x - s * 0.16, y + s * 0.16, { stroke: color, roughness: 0.6, strokeWidth: 2, seed: SEED + 1 });
  },
  bolt(rc, x, y, s, color = GOLD) {
    safe(rc, "polygon", [
      [x + s * 0.06, y - s * 0.3], [x - s * 0.16, y + s * 0.02], [x - s * 0.01, y + s * 0.02],
      [x - s * 0.08, y + s * 0.3], [x + s * 0.16, y - s * 0.02], [x + s * 0.01, y - s * 0.02],
    ], { stroke: color, roughness: 0.9, strokeWidth: 1.3, seed: SEED });
  },
  cache(rc, x, y, s, color = SAGE) {
    safe(rc, "rectangle", x - s * 0.3, y - s * 0.22, s * 0.6, s * 0.44, { stroke: color, roughness: 1, strokeWidth: 1.3, seed: SEED });
    for (let i = 0; i < 3; i++) {
      safe(rc, "line", x - s * 0.18, y - s * 0.1 + i * s * 0.1, x + s * 0.18, y - s * 0.1 + i * s * 0.1, {
        stroke: color, roughness: 0.6, strokeWidth: 1.4, seed: SEED + i,
      });
    }
  },
  cloud(rc, x, y, s, color = BLUE) {
    safe(rc, "ellipse", x - s * 0.08, y + s * 0.02, s * 0.42, s * 0.28, { stroke: color, roughness: 1.2, strokeWidth: 1.2, seed: SEED });
    safe(rc, "ellipse", x + s * 0.1, y - s * 0.04, s * 0.32, s * 0.24, { stroke: color, roughness: 1.2, strokeWidth: 1.2, seed: SEED + 1 });
    safe(rc, "ellipse", x - s * 0.16, y - s * 0.02, s * 0.26, s * 0.2, { stroke: color, roughness: 1.2, strokeWidth: 1.2, seed: SEED + 2 });
  },
  mic(rc, x, y, s, color = TERR) {
    const head = s * 0.16;
    const top = y - s * 0.3;
    const bot = y - s * 0.02;
    safe(rc, "polygon", [[x - head, top + 3], [x - head, bot - 3], [x + head, bot - 3], [x + head, top + 3]], {
      stroke: color, roughness: 0.9, strokeWidth: 1.4, seed: SEED,
    });
    safe(rc, "ellipse", x, top + 3, head * 2, 7, { stroke: color, roughness: 0.8, strokeWidth: 1.3, seed: SEED + 1 });
    for (let i = 0; i < 3; i++) {
      const yy = top + 9 + i * ((bot - top - 12) / 3);
      safe(rc, "line", x - head + 3, yy, x + head - 3, yy, { stroke: color, roughness: 0.5, strokeWidth: 0.8, seed: SEED + 2 + i });
    }
    safe(rc, "line", x, bot, x, y + s * 0.22, { stroke: color, roughness: 0.4, strokeWidth: 1.5, seed: SEED + 6 });
    safe(rc, "line", x - s * 0.13, y + s * 0.22, x + s * 0.13, y + s * 0.22, { stroke: color, roughness: 0.5, strokeWidth: 1.4, seed: SEED + 7 });
  },
  moon(rc, x, y, s, color = BLUE) {
    safe(rc, "arc", x + s * 0.02, y, s * 0.42, s * 0.42, Math.PI * 0.7, Math.PI * 1.7, false, { stroke: color, roughness: 1, strokeWidth: 1.4, seed: SEED });
    safe(rc, "arc", x + s * 0.08, y, s * 0.24, s * 0.3, Math.PI * 0.85, Math.PI * 1.55, true, { stroke: color, roughness: 1, strokeWidth: 1.2, seed: SEED + 1 });
  },
};

const drawGlyph = (rc, kind, x, y, s, color) => {
  const fn = glyphs[kind];
  if (fn) fn(rc, x, y, s, color);
};

const roundedBox = (rc, x, y, w, h, color, seed = SEED) => {
  safe(rc, "rectangle", x, y, w, h, {
    stroke: color,
    fill: lighten(color === INK ? "#171717" : color, 0) && "#141414",
    fillStyle: "solid",
    roughness: 1.15,
    strokeWidth: 1.4,
    seed,
    bowing: 0.8,
  });
};

const arrowHead = (ctx, x, y, angle, color) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-8, -3.4);
  ctx.lineTo(-8, 3.4);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.globalAlpha *= 0.9;
  ctx.fill();
  ctx.restore();
};

const drawArrow = (rc, ctx, x1, y1, x2, y2, color, dashed) => {
  safe(rc, "line", x1, y1, x2, y2, {
    stroke: color,
    roughness: 1,
    strokeWidth: 1.5,
    seed: SEED + Math.round(x1 + y2),
    strokeLineDash: dashed ? [2, 7] : undefined,
  });
  arrowHead(ctx, x2, y2, Math.atan2(y2 - y1, x2 - x1), color);
};

const fitText = (ctx, text, max) => {
  if (ctx.measureText(text).width <= max) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > max) out = out.slice(0, -1);
  return `${out}…`;
};

const wrapText = (ctx, text, max, maxLines = 3) => {
  const words = String(text).split(" ");
  const lines = [];
  let cur = "";
  words.forEach((word) => {
    const next = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(next).width <= max) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = word;
    }
  });
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = fitText(ctx, kept[maxLines - 1], max);
  return kept;
};

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

function paint(canvas, width, scene, stepIndex, progress) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const nodes = scene.nodes;
  const narrow = width < 440;
  const padX = 6;
  const padY = 6;
  const cols = Math.max(...nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...nodes.map((n) => n.row)) + 1;
  const gapX = narrow ? 30 : 44;
  const gapY = narrow ? 40 : 50;
  const cellW = (width - padX * 2 - gapX * (cols - 1)) / cols;
  const boxH = Math.max(78, Math.min(96, cellW * 0.92));
  const height = padY * 2 + rows * boxH + (rows - 1) * gapY;
  const font = "Kalam, 'Comic Sans MS', cursive";

  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const rc = rough.canvas(canvas);

  const boxOf = (node) => ({
    x: padX + node.col * (cellW + gapX),
    y: padY + node.row * (boxH + gapY),
    w: cellW,
    h: boxH,
  });
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const step = scene.steps[stepIndex] || scene.steps[0];
  const active = new Set(step.active || []);
  const moving = new Set(step.edges || []);

  const anchor = (box, toward) => {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const dx = toward.x - cx;
    const dy = toward.y - cy;
    const sx = dx === 0 ? Infinity : (box.w / 2) / Math.abs(dx);
    const sy = dy === 0 ? Infinity : (box.h / 2) / Math.abs(dy);
    const k = Math.min(sx, sy);
    return { x: cx + dx * k, y: cy + dy * k };
  };

  (scene.edges || []).forEach((edge) => {
    const a = byId[edge.from];
    const b = byId[edge.to];
    if (!a || !b) return;
    const on = moving.has(edge.id);
    ctx.save();
    ctx.globalAlpha = on ? 1 : 0.26;
    const ba = boxOf(a);
    const bb = boxOf(b);
    const c1 = { x: ba.x + ba.w / 2, y: ba.y + ba.h / 2 };
    const c2 = { x: bb.x + bb.w / 2, y: bb.y + bb.h / 2 };
    const p1 = anchor(ba, c2);
    let p2 = anchor(bb, c1);
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    p2 = { x: p2.x - (dx / len) * 10, y: p2.y - (dy / len) * 10 };
    const color = on ? GOLD : "#737373";
    const bend = edge.bend || 0;
    const mx = (p1.x + p2.x) / 2 + (-dy / len) * bend;
    const my = (p1.y + p2.y) / 2 + (dx / len) * bend;
    const dash = on ? [2, 7] : undefined;
    if (bend) {
      safe(rc, "curve", [[p1.x, p1.y], [mx, my], [p2.x, p2.y]], {
        stroke: color, roughness: 1.05, strokeWidth: 1.5, seed: SEED, strokeLineDash: dash,
      });
    } else {
      safe(rc, "line", p1.x, p1.y, p2.x, p2.y, {
        stroke: color, roughness: 0.85, strokeWidth: 1.5, seed: SEED + 3, strokeLineDash: dash,
      });
    }
    arrowHead(ctx, p2.x, p2.y, Math.atan2(p2.y - (bend ? my : p1.y), p2.x - (bend ? mx : p1.x)), color);
    if (on) {
      const t = ((progress % 1) + 1) % 1;
      const u = 1 - t;
      const px = bend ? u * u * p1.x + 2 * u * t * mx + t * t * p2.x : p1.x + (p2.x - p1.x) * t;
      const py = bend ? u * u * p1.y + 2 * u * t * my + t * t * p2.y : p1.y + (p2.y - p1.y) * t;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(px, py, 3.3, 0, Math.PI * 2);
      ctx.fillStyle = GOLD;
      ctx.fill();
    }
    if (edge.label && on) {
      const lx = bend ? mx : (p1.x + p2.x) / 2 + (-dy / len) * 11;
      const ly = bend ? my : (p1.y + p2.y) / 2 + (dx / len) * 11;
      ctx.globalAlpha = 1;
      ctx.font = `13px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const tw = ctx.measureText(edge.label).width + 8;
      ctx.fillStyle = "#0d0d0d";
      ctx.fillRect(lx - tw / 2, ly - 8, tw, 15);
      ctx.fillStyle = GOLD;
      ctx.fillText(edge.label, lx, ly);
    }
    ctx.restore();
  });

  nodes.forEach((node) => {
    const on = active.has(node.id);
    const box = boxOf(node);
    const palette = PALETTES[node.tone] || PALETTES.ink;
    const stroke = on ? palette.stroke : "#5a5a5a";
    ctx.save();
    ctx.globalAlpha = on ? 1 : 0.32;
    safe(rc, "rectangle", box.x, box.y, box.w, box.h, {
      stroke, fill: on ? palette.fill : "#101010", fillStyle: "solid",
      roughness: 1.3, strokeWidth: on ? 1.6 : 1, seed: SEED + node.col * 2 + node.row * 7,
    });
    const gs = Math.min(36, box.w * 0.4);
    drawGlyph(rc, node.glyph, box.x + box.w / 2, box.y + box.h * 0.38, gs, stroke);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `15px ${font}`;
    ctx.fillStyle = on ? INK : "#8a8a8a";
    ctx.fillText(fitText(ctx, node.title, box.w - 12), box.x + box.w / 2, box.y + box.h - 16);
    ctx.restore();
  });
  return height;
}

export default function SketchScene({ scene, caption, interval = 1900 }) {
  const frame = useRef(null);
  const canvasRef = useRef(null);
  const [width, setWidth] = useState(460);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const inView = useInView(frame);
  const steps = scene?.steps || [];

  useEffect(() => {
    const el = frame.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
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
    if (!playing || !inView || steps.length < 2) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % steps.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, steps.length, interval]);

  useEffect(() => {
    if (!playing || !inView) return undefined;
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      setProgress(((now - start) / 900) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView, index]);

  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    const fonts = document.fonts;
    if (!fonts) { setFontReady(true); return undefined; }
    let alive = true;
    Promise.all([fonts.load("400 15px Kalam"), fonts.load("700 15px Kalam")])
      .catch(() => {})
      .then(() => { if (alive) setFontReady(true); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scene || !fontReady) return;
    paint(canvas, width, scene, index, progress);
  }, [scene, width, index, progress, fontReady]);

  const step = steps[index] || {};

  return (
    <figure className="not-prose my-8 space-y-3" ref={frame}>
      <div className="rounded-[3px] plate border border-white/10 bg-[#0d0d0d] px-3 py-4">
        <div className="mb-2 flex items-center justify-between gap-3 px-1">
          <p className="text-[13px] tracking-wide text-[#cda059]" style={{ fontFamily: "Kalam, cursive" }}>{step.kicker}</p>
          {steps.length > 1 && (
            <div className="flex items-center gap-1.5">
              {steps.map((item, i) => (
                <button
                  key={item.kicker || i}
                  type="button"
                  aria-label={`Show step ${i + 1}: ${item.kicker || item.note || ""}`}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(i);
                  }}
                  className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-[#cda059]" : "bg-white/25"}`}
                />
              ))}
              <button
                type="button"
                onClick={() => setPlaying((v) => !v)}
                className="ml-1 text-[12px] tracking-wide text-white/50 hover:text-white" style={{ fontFamily: "Kalam, cursive" }}
              >
                {playing ? "pause" : "play"}
              </button>
            </div>
          )}
        </div>
        <canvas ref={canvasRef} style={{ width: "100%" }} role="img" aria-label={step.note || caption || "Sketch diagram"} />
        {step.note && (
          <p className="mt-1 px-1 text-center text-[15px] leading-relaxed text-white/80" style={{ fontFamily: "Kalam, cursive" }}>{step.note}</p>
        )}
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-ink/60">{caption}</figcaption>
      )}
    </figure>
  );
}

export { paint as paintSketch };
