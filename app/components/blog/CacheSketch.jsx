"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import rough from "roughjs";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";

// Animated, hand-drawn (Excalidraw-style) diagrams for the prompt caching post.
//
// Every scene is a storyboard: a list of drawn items, each tagged with the step in which it appears.
// Rough paths are generated once (no DOM, deterministic seeds) and rendered as plain SVG, so a step
// change only toggles opacity, transform and stroke-dashoffset on a few dozen groups. There is no
// per-frame work. Each scene has a wide layout (500 units) and a narrow layout (320 units) that are
// both scaled to the container width, so the figure never scrolls sideways.

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const FAINT = "#5a5a5a";
const GOLD = "#cda059";
const SAGE = "#799e7c";
const BLUE = "#8ca0cc";
const ROSE = "#db6767";
const TERR = "#d08a61";
const PANEL = "#0d0d0d";
const FONT = "Kalam, 'Comic Sans MS', cursive";

const FILLS = {
  [INK]: "#171717",
  [DIM]: "#141414",
  [FAINT]: "#121212",
  [GOLD]: "#1d180f",
  [SAGE]: "#121a13",
  [BLUE]: "#12161f",
  [ROSE]: "#1c1212",
  [TERR]: "#1c1510",
};

const gen = rough.generator();

/* ---------- builder ---------------------------------------------------------------------------- */

const meta = (o) => ({
  s: o.s == null ? 0 : o.s,
  h: o.h,
  dx: o.dx || 0,
  dy: o.dy || 0,
  delay: o.delay || 0,
  pulse: o.pulse,
  dash: o.dash,
  draw: o.draw !== false && !o.dash,
});

class Builder {
  constructor() {
    this.items = [];
    this.seed = 5;
  }

  ro(o, extra) {
    this.seed += 3;
    return Object.assign(
      { stroke: o.stroke || DIM, strokeWidth: o.sw || 1.5, roughness: o.rough == null ? 1.1 : o.rough, bowing: 0.8, seed: this.seed },
      extra
    );
  }

  fillOf(o) {
    if (o.fill === null) return {};
    const stroke = o.stroke || DIM;
    return { fill: o.fill || FILLS[stroke] || "#141414", fillStyle: "solid" };
  }

  push(drawables, o) {
    const paths = [];
    drawables.forEach((d) => {
      gen.toPaths(d).forEach((p) => paths.push({ d: p.d, stroke: p.stroke, sw: p.strokeWidth, fill: p.fill }));
    });
    this.items.push(Object.assign({ k: "g", paths }, meta(o)));
  }

  rect(x, y, w, h, o = {}) {
    this.push([gen.rectangle(x, y, w, h, this.ro(o, this.fillOf(o)))], o);
  }

  circle(cx, cy, r, o = {}) {
    this.push([gen.circle(cx, cy, r * 2, this.ro(o, this.fillOf(o)))], o);
  }

  ellipse(cx, cy, w, h, o = {}) {
    this.push([gen.ellipse(cx, cy, w, h, this.ro(o, this.fillOf(o)))], o);
  }

  line(x1, y1, x2, y2, o = {}) {
    this.push([gen.line(x1, y1, x2, y2, this.ro(o, {}))], o);
  }

  path(d, o = {}) {
    this.push([gen.path(d, this.ro(o, o.fill === undefined ? {} : this.fillOf(o)))], o);
  }

  arrow(x1, y1, x2, y2, o = {}) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const hd = (d) => gen.line(x2 - 8 * Math.cos(a + d), y2 - 8 * Math.sin(a + d), x2, y2, this.ro(o, { roughness: 0.4 }));
    this.push([gen.line(x1, y1, x2, y2, this.ro(o, {})), hd(0.45), hd(-0.45)], o);
  }

  // Filled panel with no outline, used to mask lines underneath a label.
  mask(x, y, w, h, o = {}) {
    this.items.push(Object.assign({ k: "m", x, y, w, mh: h }, meta(o)));
  }

  text(x, y, str, o = {}) {
    this.items.push(
      Object.assign(
        { k: "t", x, y, str, size: o.size || 14, fill: o.fill || INK, anchor: o.anchor || "middle", weight: o.weight || 400 },
        meta(o)
      )
    );
  }

  /* ----- objects ----- */

  // A token card: rectangle with a dog-eared corner and a label.
  tile(x, y, w, h, label, color, o = {}) {
    this.rect(x, y, w, h, Object.assign({}, o, { stroke: color }));
    this.path("M " + (x + w - 8) + " " + y + " L " + (x + w) + " " + (y + 8) + " L " + (x + w - 8) + " " + (y + 8) + " Z", Object.assign({}, o, { stroke: color, sw: 1, rough: 0.5, fill: null }));
    this.text(x + w / 2, y + h / 2 + 1, label, Object.assign({}, o, { size: o.size || 15 }));
  }

  // A K or V memory slot.
  slot(x, y, w, h, letter, color, o = {}) {
    this.rect(x, y, w, h, Object.assign({}, o, { stroke: color }));
    this.text(x + w / 2, y + h / 2 + 1, letter, Object.assign({}, o, { size: o.size || 15, fill: color, weight: 700 }));
  }

  // Chip outline with pins along the top and bottom edges.
  chipFrame(x, y, w, h, o = {}) {
    this.rect(x, y, w, h, Object.assign({ stroke: DIM, fill: "#101010" }, o));
    let d = "";
    for (let px = x + 14; px < x + w - 8; px += 16) {
      d += "M " + px + " " + (y - 6) + " L " + px + " " + y + " M " + px + " " + (y + h) + " L " + px + " " + (y + h + 6) + " ";
    }
    this.path(d, Object.assign({}, o, { stroke: FAINT, sw: 1.3, rough: 0.5 }));
  }

  // Small memory chip (die with pins on the left and right).
  memChip(x, y, w, h, color, o = {}) {
    this.rect(x, y, w, h, Object.assign({}, o, { stroke: color }));
    this.rect(x + w * 0.28, y + h * 0.28, w * 0.44, h * 0.44, Object.assign({}, o, { stroke: color, sw: 1, fill: null }));
    let d = "";
    [0.3, 0.7].forEach((f) => {
      d += "M " + (x - 4) + " " + (y + h * f) + " L " + x + " " + (y + h * f) + " M " + (x + w) + " " + (y + h * f) + " L " + (x + w + 4) + " " + (y + h * f) + " ";
    });
    this.path(d, Object.assign({}, o, { stroke: color, sw: 1.2, rough: 0.4 }));
  }

  stopwatch(cx, cy, r, color, angle, o = {}) {
    this.circle(cx, cy, r, Object.assign({}, o, { stroke: color }));
    this.line(cx, cy - r, cx, cy - r - 4, Object.assign({}, o, { stroke: color, rough: 0.3 }));
    this.line(cx - 3, cy - r - 5, cx + 3, cy - r - 5, Object.assign({}, o, { stroke: color, rough: 0.3 }));
    const a = (angle * Math.PI) / 180;
    this.line(cx, cy, cx + Math.sin(a) * r * 0.72, cy - Math.cos(a) * r * 0.72, Object.assign({}, o, { stroke: color, sw: 1.7, rough: 0.3 }));
    this.circle(cx, cy, 1.6, Object.assign({}, o, { stroke: color, fill: color, sw: 1, rough: 0 }));
  }

  coin(cx, cy, r, color, o = {}) {
    this.circle(cx, cy, r, Object.assign({}, o, { stroke: color }));
    this.circle(cx, cy, r * 0.68, Object.assign({}, o, { stroke: color, sw: 1, fill: null }));
    this.text(cx, cy + 1, "$", Object.assign({}, o, { size: r * 1.15, fill: color, weight: 700 }));
  }

  cabinet(x, y, w, h, color, o = {}) {
    this.rect(x, y, w, h, Object.assign({}, o, { stroke: color }));
    const dh = h / 3;
    for (let i = 0; i < 3; i++) {
      if (i > 0) this.line(x, y + dh * i, x + w, y + dh * i, Object.assign({}, o, { stroke: color, sw: 1.2, rough: 0.6 }));
      this.line(x + w * 0.35, y + dh * i + dh / 2, x + w * 0.65, y + dh * i + dh / 2, Object.assign({}, o, { stroke: color, sw: 1.8, rough: 0.3 }));
    }
  }

  // Rubber stamp: knob, stem and base plate.
  stamp(cx, cy, s, color, o = {}) {
    this.ellipse(cx, cy - s * 0.5, s * 0.7, s * 0.42, Object.assign({}, o, { stroke: color }));
    this.rect(cx - s * 0.1, cy - s * 0.3, s * 0.2, s * 0.32, Object.assign({}, o, { stroke: color, sw: 1.2 }));
    this.rect(cx - s * 0.45, cy + s * 0.02, s * 0.9, s * 0.22, Object.assign({}, o, { stroke: color }));
  }

  // Two interlocked chain links.
  link(cx, cy, s, color, o = {}) {
    this.ellipse(cx - s * 0.2, cy, s * 0.62, s * 0.38, Object.assign({}, o, { stroke: color, fill: null, sw: 1.7 }));
    this.ellipse(cx + s * 0.2, cy, s * 0.62, s * 0.38, Object.assign({}, o, { stroke: color, fill: null, sw: 1.7 }));
  }

  check(cx, cy, s, color, o = {}) {
    this.path("M " + (cx - s * 0.5) + " " + cy + " L " + (cx - s * 0.1) + " " + (cy + s * 0.4) + " L " + (cx + s * 0.55) + " " + (cy - s * 0.45), Object.assign({}, o, { stroke: color, sw: 2.2, rough: 0.4, fill: null }));
  }

  cross(cx, cy, s, color, o = {}) {
    this.path("M " + (cx - s * 0.45) + " " + (cy - s * 0.45) + " L " + (cx + s * 0.45) + " " + (cy + s * 0.45) + " M " + (cx + s * 0.45) + " " + (cy - s * 0.45) + " L " + (cx - s * 0.45) + " " + (cy + s * 0.45), Object.assign({}, o, { stroke: color, sw: 2.2, rough: 0.4, fill: null }));
  }

  // Small label plate that sits on top of a line.
  plate(cx, cy, w, h, label, color, o = {}) {
    this.rect(cx - w / 2, cy - h / 2, w, h, Object.assign({ fill: PANEL }, o, { stroke: color, sw: 1.3, rough: 0.8 }));
    this.text(cx, cy + 1, label, Object.assign({}, o, { size: o.size || 13, fill: o.textFill || INK }));
  }
}

/* ---------- scene 1: KV cache per token, prefill then decode ---------------------------------- */

function sceneKV(W) {
  const nar = W < 400;
  const b = new Builder();
  const pad = nar ? 10 : 12;
  const cols = 7;
  const colW = (W - pad * 2) / cols;
  const cx = (i) => pad + i * colW + colW / 2;
  const tw = colW - (nar ? 5 : 10);
  const th = nar ? 30 : 34;
  const sw = colW - (nar ? 8 : 14);
  const sh = nar ? 26 : 30;
  const sm = nar ? 12 : 13;
  const tileY = nar ? 34 : 34;
  const chipY = nar ? 124 : 116;
  const chipH = nar ? 106 : 118;
  const kY = chipY + (nar ? 36 : 40);
  const vY = kY + sh + 8;
  const words = ["The", "cat", "sat", "on", "the"];
  const gens = ["mat", "."];

  b.text(cx(2), 12, "prompt", { size: sm, fill: DIM });
  b.text((cx(5) + cx(6)) / 2, 12, "generated", { size: sm, fill: GOLD, s: 2 });

  words.forEach((w, i) => b.tile(cx(i) - tw / 2, tileY, tw, th, w, DIM, { s: 0, dy: -14, delay: i * 90, size: nar ? 13 : 15 }));

  b.chipFrame(pad, chipY, W - pad * 2, chipH, { s: 0, delay: 300 });
  b.text(pad + 12, chipY + 16, nar ? "KV cache (GPU memory)" : "GPU memory: the KV cache", { size: sm, fill: DIM, anchor: "start", s: 0, delay: 500 });

  for (let i = 0; i < 5; i++) {
    b.slot(cx(i) - sw / 2, kY, sw, sh, "K", BLUE, { s: 1, dy: -44, delay: i * 120 });
    b.slot(cx(i) - sw / 2, vY, sw, sh, "V", SAGE, { s: 1, dy: -44, delay: i * 120 + 70 });
  }

  // decode tokens: tile, query card, read arrow, appended K and V
  [5, 6].forEach((c, n) => {
    const st = n === 0 ? 2 : 4;
    b.tile(cx(c) - tw / 2, tileY, tw, th, gens[n], GOLD, { s: st, dy: -14, size: nar ? 13 : 15 });
    b.slot(cx(c) - tw / 2, tileY + th + 8, tw, 22, "Q", GOLD, { s: st, delay: 250, size: 14 });
    b.arrow(cx(c), tileY + th + 32, cx(c), chipY - 2, { stroke: GOLD, s: st, delay: 400, sw: 1.4 });
    b.slot(cx(c) - sw / 2, kY, sw, sh, "K", BLUE, { s: n === 0 ? 3 : 4, dy: -28, delay: n === 0 ? 0 : 900 });
    b.slot(cx(c) - sw / 2, vY, sw, sh, "V", SAGE, { s: n === 0 ? 3 : 4, dy: -28, delay: n === 0 ? 80 : 980 });
  });

  // K slots light up while a new token reads them
  [2, 4].forEach((st) => {
    for (let i = 0; i < 5; i++) {
      b.rect(cx(i) - sw / 2 - 2, kY - 2, sw + 4, sh + 4, { stroke: GOLD, fill: null, sw: 1.8, rough: 0.5, s: st, h: st + 1, delay: 450 + i * 80, draw: false });
    }
  });

  // brackets under the cache
  const by = chipY + chipH + 16;
  const bl = (x1, x2, color, label, s) => {
    b.path("M " + x1 + " " + (by - 5) + " L " + x1 + " " + by + " L " + x2 + " " + by + " L " + x2 + " " + (by - 5), { stroke: color, sw: 1.5, rough: 0.6, fill: null, s });
    b.text((x1 + x2) / 2, by + 15, label, { size: sm + 1, fill: color, weight: 700, s });
  };
  bl(cx(0) - tw / 2, cx(4) + tw / 2, GOLD, nar ? "prefill" : "prefill: all at once", 1);
  bl(cx(5) - tw / 2, cx(6) + tw / 2, BLUE, nar ? "decode" : "decode: 1 per step", 2);

  return {
    H: by + 28,
    b,
    steps: [
      { kicker: "1 · tokens in", note: "The prompt arrives as tokens. Each token will leave a key (K) and a value (V) behind.", ms: 1700 },
      { kicker: "2 · prefill", note: "Prefill: the whole prompt goes through in one parallel pass and fills the KV cache.", ms: 2300 },
      { kicker: "3 · decode", note: "Decode: the new token brings a query (Q) that reads every stored K (and its own) and blends the Vs.", ms: 2300 },
      { kicker: "4 · append", note: "Only the new token's K and V are computed and appended. Nothing old is recomputed.", ms: 2000 },
      { kicker: "5 · repeat", note: "Next token, same again: one new column in the cache per step.", ms: 2400 },
    ],
  };
}

/* ---------- scene 2: prefix hit vs miss -------------------------------------------------------- */

function scenePrefix(W) {
  const nar = W < 400;
  const b = new Builder();
  const sm = nar ? 12 : 13;
  const parts = nar
    ? [{ l: "tools", w: 56 }, { l: "system", w: 62 }, { l: "history", w: 66 }, { l: "question", w: 74 }]
    : [{ l: "tools", w: 62 }, { l: "system", w: 76 }, { l: "history", w: 86 }, { l: "question", w: 86 }];
  const gap = nar ? 6 : 6;
  const rows = [
    { name: "request 1", st: ["new", "new", "new", "new"], ang: 300, cap: "slow", col: GOLD },
    { name: "request 2", st: ["hit", "hit", "hit", "new"], ang: 70, cap: "fast", col: SAGE },
    { name: "request 3", st: ["hit", "miss", "miss", "miss"], ang: 300, cap: "slow", col: ROSE },
  ];
  const pitch = nar ? 104 : 86;
  const y0 = nar ? 6 : 10;
  const x0 = nar ? 10 : 84;
  const ch = nar ? 42 : 46;
  const COL = { hit: SAGE, new: GOLD, miss: ROSE };

  rows.forEach((row, r) => {
    const y = y0 + r * pitch;
    const cardY = nar ? y + 22 : y + 4;
    const labelY = nar ? y + 8 : cardY + ch / 2;
    b.text(nar ? 10 : 8, labelY, row.name, { size: nar ? 14 : 15, weight: 700, anchor: "start", s: r });
    let x = x0;
    parts.forEach((p, i) => {
      const st = row.st[i];
      const col = COL[st];
      const dl = i * 120;
      b.rect(x, cardY, p.w, ch, { stroke: col, s: r, delay: dl, dash: st === "miss" ? [4, 4] : undefined, dy: 10 });
      b.text(x + p.w / 2, cardY + ch / 2 + 1, p.l, { size: nar ? 13 : 15, s: r, delay: dl, dy: 10 });
      if (st === "hit") {
        b.check(x + p.w - 9, cardY + 9, 8, SAGE, { s: r, delay: dl + 350 });
        b.rect(x - 2, cardY - 2, p.w + 4, ch + 4, { stroke: SAGE, fill: null, sw: 1.8, rough: 0.5, s: r, h: r + 1, delay: dl + 200, draw: false });
      }
      if (st === "miss" && i === 1) b.cross(x + p.w - 9, cardY + 9, 8, ROSE, { s: r, delay: 500 });
      x += p.w + gap;
    });
    // stopwatch
    const scx = nar ? W - 24 : W - 46;
    const scy = nar ? y + 8 : cardY + 18;
    b.stopwatch(scx, scy, nar ? 10 : 14, row.col, row.ang, { s: r, delay: 700 });
    b.text(nar ? scx - 20 : scx, nar ? scy + 1 : scy + 30, row.cap, { size: sm, fill: row.col, anchor: nar ? "end" : "middle", s: r, delay: 800 });
    if (row.st[1] === "miss") {
      const cxk = x0 + parts[0].w + gap / 2;
      b.path("M " + cxk + " " + (cardY - 6) + " l 4 9 l -7 9 l 7 9 l -6 9 l 4 9", { stroke: ROSE, sw: 1.8, rough: 0.4, fill: null, s: r, delay: 450 });
    }
  });

  const ly = y0 + 3 * pitch + (nar ? -6 : -8);
  const legend = nar
    ? [[10, SAGE, "reused"], [104, GOLD, "computed"], [200, ROSE, "recomputed"]]
    : [[84, SAGE, "reused from cache"], [230, GOLD, "computed"], [330, ROSE, "recomputed"]];
  legend.forEach((l) => {
    b.rect(l[0], ly - 7, 14, 14, { stroke: l[1], s: 0, rough: 0.8, dash: l[1] === ROSE ? [3, 3] : undefined, delay: 600 });
    b.text(l[0] + 20, ly, l[2], { size: sm, fill: DIM, anchor: "start", s: 0, delay: 600 });
  });

  return {
    H: ly + 16,
    b,
    steps: [
      { kicker: "1 · cold start", note: "The first request computes everything, then the provider saves it.", ms: 2600 },
      { kicker: "2 · same start", note: "Same tools, system and history: those blocks are reused. Only the new question is computed, so it starts faster.", ms: 3000 },
      { kicker: "3 · one edit", note: "Edit the system prompt and that block and everything after it misses. The match stops at the first difference.", ms: 3200 },
    ],
  };
}

/* ---------- scene 3: block hashing ------------------------------------------------------------- */

function sceneHash(W) {
  const nar = W < 400;
  const b = new Builder();
  const sm = nar ? 12 : 13;
  const bw = nar ? 92 : 138;
  const gapx = nar ? 12 : 34;
  const x0 = (W - (bw * 3 + gapx * 2)) / 2;
  const bx = (i) => x0 + i * (bw + gapx);
  const bcx = (i) => bx(i) + bw / 2;
  const blocks = [["The cat", "sat on"], ["the mat", "and then"], ["purred", "all day"]];
  const by = 30;
  const bh = nar ? 46 : 50;
  const stampY = by + bh + (nar ? 24 : 26);
  const tagY = stampY + (nar ? 26 : 26);
  const tagH = 32;

  b.text(W / 2, 10, "a prompt cut into blocks of 4 tokens", { size: sm, fill: DIM, s: 0 });
  blocks.forEach((t, i) => {
    b.rect(bx(i), by, bw, bh, { stroke: BLUE, s: 0, dy: -10, delay: i * 140 });
    b.text(bcx(i), by + bh * 0.34, t[0], { size: nar ? 13 : 15, s: 0, dy: -10, delay: i * 140 });
    b.text(bcx(i), by + bh * 0.72, t[1], { size: nar ? 13 : 15, s: 0, dy: -10, delay: i * 140 });
  });

  const tags = nar ? ["h1", "h2", "h3"] : ["h1 = H(b1)", "h2 = H(h1, b2)", "h3 = H(h2, b3)"];
  [0, 1, 2].forEach((i) => {
    const st = i + 1;
    // stamp presses, then fades as the tag drops out
    b.stamp(bcx(i), stampY, nar ? 24 : 26, GOLD, { s: st, h: st + 1, dy: -16 });
    b.arrow(bcx(i), by + bh + 2, bcx(i), stampY - 16, { stroke: FAINT, s: st, h: st + 1, sw: 1.2 });
    b.rect(bx(i), tagY, bw, tagH, { stroke: GOLD, s: st, dy: -16, delay: 350 });
    b.text(bcx(i), tagY + tagH / 2 + 1, tags[i], { size: nar ? 15 : 14, weight: nar ? 700 : 400, s: st, dy: -16, delay: 350 });
    if (i > 0) {
      const lx = bx(i) - gapx / 2;
      b.link(lx, tagY + tagH / 2, nar ? 22 : 28, GOLD, { s: st, delay: 700 });
    }
  });
  b.text(W / 2, tagY + tagH + 18, nar ? "each hash folds in the one before" : "each hash covers the previous hash plus this block's tokens", { size: sm, fill: DIM, s: 3, delay: 800 });

  // lookup row
  const ly = tagY + tagH + (nar ? 58 : 56);
  b.text(W / 2, ly - 14, "a new request, same first 8 tokens", { size: sm, fill: DIM, s: 4 });
  const verdict = [
    { c: SAGE, t: nar ? "h1 ✓" : "h1 matches", ok: true },
    { c: SAGE, t: nar ? "h2 ✓" : "h2 matches", ok: true },
    { c: ROSE, t: nar ? "h3′ ✗" : "h3′ differs", ok: false },
  ];
  verdict.forEach((v, i) => {
    b.rect(bx(i), ly, bw, 34, { stroke: FAINT, s: 4, delay: i * 120, sw: 1.3 });
    b.text(bcx(i), ly + 18, nar ? "block " + (i + 1) : "block " + (i + 1) + " hash", { size: sm, fill: DIM, s: 4, delay: i * 120 });
    b.rect(bx(i), ly, bw, 34, { stroke: v.c, s: 5, delay: i * 300, dash: v.ok ? undefined : [4, 4] });
    b.text(bcx(i), ly + 18, v.t, { size: nar ? 14 : 14, fill: INK, s: 5, delay: i * 300 });
    if (v.ok) {
      b.memChip(bcx(i) - 14, ly + 46, 28, 18, SAGE, { s: 5, dy: -10, delay: i * 300 + 250 });
      b.text(bcx(i), ly + 78, "reuse", { size: sm, fill: SAGE, s: 5, delay: i * 300 + 350 });
    } else {
      b.stopwatch(bcx(i), ly + 56, 10, ROSE, 280, { s: 5, dy: -10, delay: 750 });
      b.text(bcx(i), ly + 78, "compute", { size: sm, fill: ROSE, s: 5, delay: 850 });
    }
  });

  return {
    H: ly + 92,
    b,
    steps: [
      { kicker: "1 · blocks", note: "The server cuts the KV cache into fixed-size blocks, like pages in an operating system.", ms: 2000 },
      { kicker: "2 · hash", note: "Each block gets a hash of its own tokens.", ms: 1800 },
      { kicker: "3 · chain", note: "The next hash also folds in the previous one, so a block's identity covers the whole prefix before it.", ms: 2200 },
      { kicker: "4 · chain", note: "Third block: same again. Change any early token and every later hash changes.", ms: 2200 },
      { kicker: "5 · lookup", note: "A new request is hashed block by block and each hash is looked up in a table.", ms: 2000 },
      { kicker: "6 · hit / miss", note: "Matching blocks reuse stored K/V. At the first miss, everything after it is computed.", ms: 3200 },
    ],
  };
}

/* ---------- scene 4: radix tree ---------------------------------------------------------------- */

function sceneRadix(W) {
  const nar = W < 400;
  const b = new Builder();
  const sm = nar ? 12 : 13;

  const P = nar
    ? {
        root: [160, 20], n1: [160, 92], n2: [52, 176], n3: [160, 176], n4: [268, 176],
        Lr: [52, 262], La: [118, 262], Lb: [202, 262], Ld: [268, 262],
      }
    : {
        root: [24, 140], n1: [142, 140], n2: [284, 62], n3: [284, 140], n4: [284, 218],
        Lr: [404, 62], La: [404, 104], Lb: [404, 176], Ld: [404, 218],
      };
  const lab = nar
    ? { e1: "system + tools", e2: "chat", e3: "doc X", e4: "doc Y", er: "reply", ea: "q 1", eb: "q 2", ed: "q 3", w: [92, 44, 48, 48, 46, 34, 34, 34] }
    : { e1: "system + tools", e2: "chat: user 1", e3: "doc X", e4: "doc Y", er: "reply, user 2", ea: "question 1", eb: "question 2", ed: "question 3", w: [92, 82, 48, 48, 88, 68, 68, 68] };

  const mid = (a, c, t) => [P[a][0] + (P[c][0] - P[a][0]) * (t == null ? 0.5 : t), P[a][1] + (P[c][1] - P[a][1]) * (t == null ? 0.5 : t)];

  const edge = (from, to, label, w, s, delay, o = {}) => {
    const [x1, y1] = P[from];
    const [x2, y2] = P[to];
    b.line(x1, y1, x2, y2, { stroke: DIM, s, delay, sw: 1.8, rough: 0.8, pulse: o.pulse, h: o.h });
    const [mx, my] = mid(from, to);
    b.plate(mx, my, w, 20, label, DIM, { s, delay: delay + 250, size: sm, pulse: o.pulse, h: o.h });
  };
  const node = (k, s, delay, color, o = {}) => b.circle(P[k][0], P[k][1], nar ? 7 : 7.5, { stroke: color, fill: color, s, delay, sw: 1.5, rough: 0.5, pulse: o.pulse, dy: 0, h: o.h });

  // root
  node("root", 0, 0, DIM);
  b.text(P.root[0] + (nar ? 26 : 0), P.root[1] + (nar ? 0 : -16), "root", { size: sm, fill: DIM, s: 0 });

  // request 1 builds a chain
  edge("root", "n1", lab.e1, lab.w[0], 0, 150, { pulse: [1, 2, 3] });
  node("n1", 0, 500, SAGE, { pulse: [1, 2, 3] });
  edge("n1", "n2", lab.e2, lab.w[1], 0, 700);
  node("n2", 0, 1100, BLUE);
  edge("n2", "Lr", lab.er, lab.w[4], 0, 1250, { h: 4 });
  node("Lr", 0, 1650, GOLD, { h: 4 });
  b.memChip(P.Lr[0] + (nar ? -14 : 14), P.Lr[1] + (nar ? 16 : -9), 28, 18, SAGE, { s: 0, delay: 1800, h: 4 });
  // request 2 branches off the shared start
  edge("n1", "n3", lab.e3, lab.w[2], 1, 100, { pulse: [2, 3] });
  node("n3", 1, 450, BLUE, { pulse: [2] });
  edge("n3", "La", lab.ea, lab.w[5], 1, 650);
  node("La", 1, 1050, GOLD);
  b.memChip(P.La[0] + (nar ? -14 : 14), P.La[1] + (nar ? 16 : -17), 28, 18, SAGE, { s: 1, delay: 1200 });
  // request 3 shares system and doc X
  edge("n3", "Lb", lab.eb, lab.w[6], 2, 650);
  node("Lb", 2, 1050, GOLD);
  b.memChip(P.Lb[0] + (nar ? -14 : 14), P.Lb[1] + (nar ? 16 : 0), 28, 18, SAGE, { s: 2, delay: 1200 });
  // request 4 brings a new document
  edge("n1", "n4", lab.e4, lab.w[3], 3, 100);
  node("n4", 3, 450, BLUE);
  edge("n4", "Ld", lab.ed, lab.w[7], 3, 650);
  node("Ld", 3, 1050, GOLD);
  b.memChip(P.Ld[0] + (nar ? -14 : 14), P.Ld[1] + (nar ? 16 : -9), 28, 18, SAGE, { s: 3, delay: 1200 });
  // eviction: the oldest leaf goes first
  b.circle(P.Lr[0], P.Lr[1], 7.5, { stroke: FAINT, fill: "#101010", s: 4, dash: [3, 3], sw: 1.5, rough: 0.5 });
  b.stopwatch(P.Lr[0] + (nar ? 0 : 22), P.Lr[1] + (nar ? 34 : 0), 11, ROSE, 300, { s: 4, delay: 250 });
  b.text(P.Lr[0] + (nar ? 0 : 22), P.Lr[1] + (nar ? 56 : 24), "least recent", { size: sm, fill: ROSE, s: 4, delay: 400 });

  return {
    H: nar ? 330 : 262,
    b,
    steps: [
      { kicker: "1 · first request", note: "The first request lays down a path. Edges hold whole runs of tokens, not single tokens.", ms: 2800 },
      { kicker: "2 · shared start", note: "A second request with the same system and tools reuses that edge and branches where it differs.", ms: 2800 },
      { kicker: "3 · shared more", note: "A third request shares even more: system, tools and the same document.", ms: 2600 },
      { kicker: "4 · new branch", note: "A different document branches off right after the shared system and tools.", ms: 2600 },
      { kicker: "5 · evict", note: "When memory fills up, the least recently used leaf is evicted first.", ms: 3000 },
    ],
  };
}

/* ---------- scene 5: request layout ------------------------------------------------------------ */

function sceneLayout(W) {
  const nar = W < 400;
  const b = new Builder();
  const sm = nar ? 12 : 13;
  const sx = nar ? 10 : 10;
  const sw = nar ? W - 20 : 292;
  const rh = nar ? 32 : 32;
  const pitch = nar ? 38 : 39;
  const top = nar ? 30 : 32;
  const rows = [
    { l: "tools (fixed order)", stable: true },
    { l: "system prompt (frozen)", stable: true },
    { l: "examples + reference docs", stable: true },
    { l: "conversation so far (append only)", stable: false },
    { l: "latest user message", stable: false },
    { l: "request IDs, user data", stable: false, last: true },
  ];
  const ry = (i) => top + i * pitch + (i >= 3 ? 30 : 0);

  // optional timestamp slot (step 5, the cautionary tale)
  b.rect(sx, 2, nar ? 150 : 170, 22, { stroke: ROSE, s: 4, dx: -30, rough: 0.8 });
  b.text(sx + (nar ? 75 : 85), 14, "12:04:31 timestamp", { size: sm, fill: ROSE, s: 4, dx: -30 });

  rows.forEach((r, i) => {
    const col = r.stable ? SAGE : r.last ? ROSE : GOLD;
    const dl = i * 170;
    b.rect(sx, ry(i), sw, rh, { stroke: col, s: 0, dy: -16, delay: dl, h: r.stable ? 4 : undefined });
    b.text(sx + sw / 2, ry(i) + rh / 2 + 1, r.l, { size: nar ? 13 : 14, s: 0, dy: -16, delay: dl, h: r.stable ? 4 : undefined });
    if (r.stable) {
      b.rect(sx, ry(i), sw, rh, { stroke: ROSE, s: 4, dash: [4, 4], delay: i * 100 });
      b.text(sx + sw / 2, ry(i) + rh / 2 + 1, r.l, { size: nar ? 13 : 14, s: 4, delay: i * 100 });
      b.rect(sx - 2, ry(i) - 2, sw + 4, rh + 4, { stroke: SAGE, fill: null, sw: 1.8, rough: 0.5, s: 2, h: 3, pulse: 2, delay: i * 150, draw: false });
    }
  });
  b.cross(sx + sw - 14, ry(0) + rh / 2, 12, ROSE, { s: 4, delay: 500 });

  // breakpoint marker slides in
  const by = ry(2) + rh + 15;
  b.line(sx - 4, by, sx + sw + 4, by, { stroke: GOLD, dash: [6, 5], s: 1, dx: -40, sw: 1.6, rough: 0.6 });
  b.mask(sx + sw / 2 - 66, by - 10, 132, 20, { s: 1, dx: -40 });
  b.text(sx + sw / 2, by + 1, "cache breakpoint", { size: sm + 1, fill: GOLD, s: 1, dx: -40 });

  // consequences
  if (!nar) {
    const px = 318;
    const pw = W - px - 6;
    b.rect(px, ry(0), pw, ry(2) + rh - ry(0), { stroke: SAGE, s: 2, h: 4, rough: 0.8, dx: 20, delay: 100 });
    b.rect(px, ry(0), pw, ry(2) + rh - ry(0), { stroke: ROSE, s: 4, rough: 0.8 });
    b.cabinet(px + 14, ry(0) + 22, 42, 54, SAGE, { s: 2, h: 4, dx: 20, delay: 250 });
    b.cabinet(px + 14, ry(0) + 22, 42, 54, ROSE, { s: 4 });
    b.text(px + 66, ry(0) + 32, "reused", { size: sm, fill: SAGE, anchor: "start", s: 2, h: 4, dx: 20, delay: 350, weight: 700 });
    b.text(px + 66, ry(0) + 52, "cheaper reads", { size: sm, anchor: "start", s: 2, h: 4, dx: 20, delay: 350 });
    b.text(px + 66, ry(0) + 70, "no prefill", { size: sm, anchor: "start", s: 2, h: 4, dx: 20, delay: 350 });
    b.text(px + 66, ry(0) + 32, "cache miss", { size: sm, fill: ROSE, anchor: "start", s: 4, weight: 700 });
    b.text(px + 66, ry(0) + 52, "all of it", { size: sm, anchor: "start", s: 4 });
    b.text(px + 66, ry(0) + 70, "recomputed", { size: sm, anchor: "start", s: 4 });
    b.cross(px + 35, ry(0) + 49, 18, ROSE, { s: 4, delay: 300 });

    b.rect(px, ry(3), pw, ry(5) + rh - ry(3), { stroke: GOLD, s: 3, rough: 0.8, dx: 20, delay: 100 });
    b.coin(px + 28, ry(3) + 28, 15, GOLD, { s: 3, dx: 20, delay: 250 });
    b.stopwatch(px + 28, ry(3) + 72, 13, GOLD, 300, { s: 3, dx: 20, delay: 350 });
    b.text(px + 54, ry(3) + 28, "full price", { size: sm, anchor: "start", s: 3, dx: 20, delay: 450 });
    b.text(px + 54, ry(3) + 72, "full prefill", { size: sm, anchor: "start", s: 3, dx: 20, delay: 550 });
    return { H: ry(5) + rh + 10, b, steps: layoutSteps() };
  }
  const py = ry(5) + rh + 14;
  const pw = (W - 28) / 2;
  const ph = 86;
  b.rect(10, py, pw, ph, { stroke: SAGE, s: 2, h: 4, rough: 0.8, dy: 12 });
  b.rect(10, py, pw, ph, { stroke: ROSE, s: 4, rough: 0.8 });
  b.cabinet(20, py + 18, 34, 46, SAGE, { s: 2, h: 4, dy: 12, delay: 200 });
  b.cabinet(20, py + 18, 34, 46, ROSE, { s: 4 });
  b.text(62, py + 26, "reused", { size: sm, fill: SAGE, anchor: "start", s: 2, h: 4, delay: 300, weight: 700 });
  b.text(62, py + 46, "cheap reads", { size: sm, anchor: "start", s: 2, h: 4, delay: 300 });
  b.text(62, py + 64, "no prefill", { size: sm, anchor: "start", s: 2, h: 4, delay: 300 });
  b.text(62, py + 26, "cache miss", { size: sm, fill: ROSE, anchor: "start", s: 4, weight: 700 });
  b.text(62, py + 46, "all of it", { size: sm, anchor: "start", s: 4 });
  b.text(62, py + 64, "recomputed", { size: sm, anchor: "start", s: 4 });
  b.cross(37, py + 41, 16, ROSE, { s: 4, delay: 300 });
  b.rect(18 + pw, py, pw, ph, { stroke: GOLD, s: 3, rough: 0.8, dy: 12 });
  b.coin(40 + pw, py + 24, 12, GOLD, { s: 3, dy: 12, delay: 200 });
  b.stopwatch(40 + pw, py + 62, 11, GOLD, 300, { s: 3, dy: 12, delay: 300 });
  b.text(62 + pw, py + 24, "full price", { size: sm, anchor: "start", s: 3, delay: 400 });
  b.text(62 + pw, py + 62, "full prefill", { size: sm, anchor: "start", s: 3, delay: 500 });
  return { H: py + ph + 8, b, steps: layoutSteps() };
}

function layoutSteps() {
  return [
    { kicker: "1 · stack it", note: "Build the request top to bottom: things that never change first, things that always change last.", ms: 2400 },
    { kicker: "2 · breakpoint", note: "Mark the end of the stable part with a cache breakpoint.", ms: 2200 },
    { kicker: "3 · reused", note: "Everything above the breakpoint is identical every call, so it is read from the cache.", ms: 2600 },
    { kicker: "4 · fresh", note: "History, the new message and per-request data are computed fresh, and that is fine.", ms: 2400 },
    { kicker: "5 · the trap", note: "Put a timestamp at the top and every request is unique. Nothing matches, so the whole prompt is recomputed.", ms: 3600 },
  ];
}

const BUILDERS = {
  "kv-per-token": { build: sceneKV, label: "Prompt tokens go into GPU memory as keys and values during prefill, then each generated token appends one key and value during decode." },
  "prefix-match": { build: scenePrefix, label: "Three requests as stacked sections. The second reuses the first three sections from the cache and is faster. The third edits the system prompt, so everything after it is recomputed." },
  "block-hash": { build: sceneHash, label: "A prompt cut into blocks. Each block is stamped with a hash that includes the previous hash, then a new request looks the hashes up until the first mismatch." },
  "radix-tree": { build: sceneRadix, label: "A radix tree of requests: a shared system and tools edge branches into chats and documents and questions. The least recently used leaf is evicted first." },
  "request-layout": { build: sceneLayout, label: "A request stacked for caching: tools, system and reference material, a cache breakpoint, then history, the latest message and per-request data. A timestamp at the top breaks the cache." },
};

const CACHE = {};
function getScene(name, W) {
  const key = name + ":" + W;
  if (!CACHE[key]) CACHE[key] = BUILDERS[name].build(W);
  return CACHE[key];
}

/* ---------- rendering -------------------------------------------------------------------------- */

const HOLD_MS = 3200;

function Item({ it, step, animate }) {
  const vis = step >= it.s && (it.h == null || step < it.h);
  const pulsing = it.pulse != null && step >= 0 && (Array.isArray(it.pulse) ? it.pulse.indexOf(step) >= 0 : it.pulse === step);
  const dl = vis ? it.delay : 0;
  const style = {
    opacity: vis ? 1 : 0,
    transform: vis ? "none" : "translate(" + it.dx + "px," + it.dy + "px)",
    transition: animate ? (vis ? "opacity .4s ease " + dl + "ms, transform .6s cubic-bezier(.2,.8,.2,1) " + dl + "ms" : "opacity .25s ease, transform .25s ease") : "none",
  };
  if (pulsing && animate) style.animationDelay = it.delay + "ms";
  const cls = pulsing && animate ? "cs-pulse" : undefined;

  if (it.k === "m") {
    return (
      <g style={style} className={cls}>
        <rect x={it.x} y={it.y} width={it.w} height={it.mh} fill={PANEL} />
      </g>
    );
  }
  if (it.k === "t") {
    return (
      <g style={style} className={cls}>
        <text
          x={it.x}
          y={it.y}
          fill={it.fill}
          fontSize={it.size}
          fontWeight={it.weight}
          textAnchor={it.anchor}
          dominantBaseline="central"
          fontFamily={FONT}
        >
          {it.str}
        </text>
      </g>
    );
  }
  return (
    <g style={style} className={cls}>
      {it.paths.map((p, i) => {
        const isStroke = p.stroke && p.stroke !== "none";
        const props = {
          d: p.d,
          fill: p.fill && p.fill !== "none" ? p.fill : "none",
          stroke: isStroke ? p.stroke : "none",
          strokeWidth: isStroke ? p.sw : 0,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        };
        if (isStroke && it.dash) props.strokeDasharray = it.dash.join(" ");
        if (isStroke && it.draw) {
          props.pathLength = 1;
          props.strokeDasharray = 1;
          props.strokeDashoffset = vis ? 0 : 1;
          props.style = { transition: animate ? (vis ? "stroke-dashoffset .8s ease " + dl + "ms" : "none") : "none" };
        }
        return <path key={i} {...props} />;
      })}
    </g>
  );
}

function Svg({ scene, W, step, animate, label }) {
  const sc = getScene(scene, W);
  const vb = "-4 -4 " + (W + 8) + " " + (sc.H + 8);
  return (
    <svg
      viewBox={vb}
      role="img"
      aria-label={label}
      className="block h-auto w-full"
      style={{ aspectRatio: (W + 8) + " / " + (sc.H + 8) }}
    >
      {sc.b.items.map((it, i) => (
        <Item key={i} it={it} step={step} animate={animate} />
      ))}
    </svg>
  );
}

export default function CacheSketch({ scene, caption }) {
  const frame = useRef(null);
  const def = BUILDERS[scene];
  const wide = useMemo(() => (def ? getScene(scene, 500) : null), [scene, def]);
  const steps = wide ? wide.steps : [];
  const last = steps.length - 1;

  // SSR and no-JS render the finished drawing. Once mounted, the scene is rewound and plays when visible.
  const [step, setStep] = useState(last);
  const [animate, setAnimate] = useState(false);
  const [armed, setArmed] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rm) {
      setReduced(true);
      return undefined;
    }
    setStep(-1);
    setArmed(true);
    return undefined;
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!armed || !inView || paused) return undefined;
    let alive = true;
    let timer = 0;
    const later = (fn, ms) => {
      timer = window.setTimeout(() => {
        if (alive) fn();
      }, ms);
    };
    const play = (i) => {
      setStep(i);
      if (i < last) later(() => play(i + 1), steps[i].ms);
      else
        later(() => {
          setStep(-1);
          later(() => play(0), 900);
        }, HOLD_MS);
    };
    setAnimate(true);
    setStep(-1);
    later(() => play(0), 250);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [armed, inView, paused, run, last, steps]);

  if (!def) return null;

  const shown = steps[Math.max(0, Math.min(step, last))] || steps[0];
  const doAnimate = animate && !reduced;

  return (
    <figure className="not-prose my-8 space-y-3" ref={frame}>
      <div className="overflow-hidden rounded-[3px] plate border border-white/10 bg-[#0d0d0d] px-3 py-3 sm:py-4">
        <div className="mb-2 flex items-center justify-between gap-3 px-1">
          <p className="text-[13px] tracking-wide text-[#cda059]" style={{ fontFamily: "Kalam, cursive" }}>
            {shown.kicker}
          </p>
          <div className="flex items-center gap-1.5">
            {steps.map((s, i) => (
              <button
                key={s.kicker}
                type="button"
                aria-label={"Show step " + (i + 1) + ": " + s.kicker}
                onClick={() => {
                  setPaused(true);
                  setAnimate(true);
                  setStep(i);
                }}
                className={"h-2 w-2 rounded-full " + (i === Math.max(0, step) ? "bg-[#cda059]" : "bg-white/25")}
              />
            ))}
            {!reduced ? (
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  setRun((r) => r + 1);
                }}
                className="ml-1 text-[12px] tracking-wide text-white/50 hover:text-white"
                style={{ fontFamily: "Kalam, cursive" }}
              >
                replay
              </button>
            ) : null}
          </div>
        </div>
        <div className="min-[480px]:hidden">
          <Svg scene={scene} W={320} step={step} animate={doAnimate} label={def.label} />
        </div>
        <div className="hidden min-[480px]:block">
          <Svg scene={scene} W={500} step={step} animate={doAnimate} label={def.label} />
        </div>
        <p
          className="mt-2 min-h-[3.4rem] px-1 text-center text-[15px] leading-relaxed text-white/80"
          style={{ fontFamily: "Kalam, cursive" }}
        >
          {shown.note}
        </p>
      </div>
      {caption ? (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-ink/60">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
