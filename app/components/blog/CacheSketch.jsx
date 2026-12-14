"use client";

import { useEffect, useRef } from "react";
import rough from "roughjs";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";

// Hand-drawn (Excalidraw-style) static diagrams for the prompt caching post.
// Every scene draws into an SVG with a fixed viewBox, so the figure reserves its
// height before JavaScript runs and nothing shifts when the sketch appears.

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const FAINT = "#525252";
const GOLD = "#cda059";
const SAGE = "#799e7c";
const BLUE = "#8ca0cc";
const ROSE = "#db6767";
const TERR = "#d08a61";
const PANEL = "#0d0d0d";
const FONT = "Kalam, 'Comic Sans MS', cursive";
const NS = "http://www.w3.org/2000/svg";

const FILLS = {
  [INK]: "#171717",
  [DIM]: "#141414",
  [GOLD]: "#1d180f",
  [SAGE]: "#121a13",
  [BLUE]: "#12161f",
  [ROSE]: "#1c1212",
  [TERR]: "#1c1510",
};

function pen(svg, rc) {
  let seed = 11;
  const next = () => (seed += 3);

  const text = (x, y, str, { size = 15, fill = INK, anchor = "middle", weight = 400 } = {}) => {
    const el = document.createElementNS(NS, "text");
    el.setAttribute("x", String(x));
    el.setAttribute("y", String(y));
    el.setAttribute("fill", fill);
    el.setAttribute("font-size", String(size));
    el.setAttribute("font-weight", String(weight));
    el.setAttribute("text-anchor", anchor);
    el.setAttribute("dominant-baseline", "central");
    el.setAttribute("font-family", FONT);
    el.textContent = str;
    svg.appendChild(el);
  };

  const box = (x, y, w, h, { stroke = DIM, dash, fill, sw = 1.5, rough: r = 1.2 } = {}) => {
    svg.appendChild(
      rc.rectangle(x, y, w, h, {
        stroke,
        fill: fill || FILLS[stroke] || "#141414",
        fillStyle: "solid",
        strokeWidth: sw,
        roughness: r,
        bowing: 0.8,
        seed: next(),
        strokeLineDash: dash,
      })
    );
  };

  const outline = (x, y, w, h, { stroke = FAINT, dash = [5, 5], sw = 1.2 } = {}) => {
    svg.appendChild(
      rc.rectangle(x, y, w, h, { stroke, strokeWidth: sw, roughness: 1.1, seed: next(), strokeLineDash: dash })
    );
  };

  const line = (x1, y1, x2, y2, { stroke = DIM, dash, sw = 1.4 } = {}) => {
    svg.appendChild(
      rc.line(x1, y1, x2, y2, { stroke, strokeWidth: sw, roughness: 0.9, seed: next(), strokeLineDash: dash })
    );
  };

  const head = (x, y, angle, stroke) => {
    const len = 8;
    const spread = 0.45;
    [-spread, spread].forEach((d) => {
      svg.appendChild(
        rc.line(x - len * Math.cos(angle + d), y - len * Math.sin(angle + d), x, y, {
          stroke,
          strokeWidth: 1.4,
          roughness: 0.5,
          seed: next(),
        })
      );
    });
  };

  const arrow = (x1, y1, x2, y2, { stroke = DIM, dash } = {}) => {
    line(x1, y1, x2, y2, { stroke, dash });
    head(x2, y2, Math.atan2(y2 - y1, x2 - x1), stroke);
  };

  // Elbow connector: horizontal, vertical, horizontal.
  const elbow = (x1, y1, x2, y2, { stroke = DIM, dash } = {}) => {
    const mx = (x1 + x2) / 2;
    svg.appendChild(
      rc.linearPath(
        [
          [x1, y1],
          [mx, y1],
          [mx, y2],
          [x2 - 2, y2],
        ],
        { stroke, strokeWidth: 1.4, roughness: 0.9, seed: next(), strokeLineDash: dash }
      )
    );
    head(x2, y2, 0, stroke);
  };

  const chip = (x, y, w, h, label, stroke, opts = {}) => {
    box(x, y, w, h, { stroke, dash: opts.dash, fill: opts.fill });
    text(x + w / 2, y + h / 2 + 1, label, { size: opts.size || 15, fill: opts.color || INK });
  };

  const backing = (x, y, w, h) => {
    const el = document.createElementNS(NS, "rect");
    el.setAttribute("x", String(x));
    el.setAttribute("y", String(y));
    el.setAttribute("width", String(w));
    el.setAttribute("height", String(h));
    el.setAttribute("fill", PANEL);
    svg.appendChild(el);
  };

  return { text, box, outline, line, arrow, elbow, chip, backing };
}

/* 1. One K and one V per token ------------------------------------------- */
function kvPerToken(p) {
  const xs = [14, 70, 126, 182, 238];
  const words = ["The", "cat", "sat", "on", "the"];

  p.text(150, 10, "prompt tokens", { size: 13, fill: DIM });
  p.text(404, 10, "next token", { size: 13, fill: GOLD });

  xs.forEach((x, i) => {
    p.chip(x, 22, 48, 32, words[i], DIM);
    p.arrow(x + 24, 56, x + 24, 94, { stroke: FAINT });
    p.chip(x, 98, 48, 30, "K", BLUE);
    p.chip(x, 136, 48, 30, "V", SAGE);
  });

  p.outline(6, 86, 292, 92);
  p.text(152, 192, "KV cache: one K and one V per token, per layer", { size: 13, fill: DIM });

  p.chip(380, 22, 48, 32, "mat", GOLD);
  p.arrow(404, 56, 404, 94, { stroke: FAINT });
  p.chip(380, 98, 48, 30, "Q", GOLD);
  p.arrow(378, 113, 304, 113, { stroke: GOLD });
  p.text(404, 146, "Q is compared with", { size: 13, fill: INK });
  p.text(404, 164, "every K, then blends", { size: 13, fill: INK });
  p.text(404, 182, "the Vs", { size: 13, fill: INK });

  p.line(250, 214, 250, 292, { stroke: FAINT, dash: [3, 5], sw: 1.1 });
  p.text(125, 228, "prefill", { size: 17, fill: GOLD, weight: 700 });
  p.text(125, 252, "the whole prompt goes through", { size: 13, fill: INK });
  p.text(125, 270, "in one parallel pass,", { size: 13, fill: INK });
  p.text(125, 288, "filling the cache", { size: 13, fill: INK });
  p.text(375, 228, "decode", { size: 17, fill: BLUE, weight: 700 });
  p.text(375, 252, "one token at a time; each step", { size: 13, fill: INK });
  p.text(375, 270, "adds one K and V, and reads", { size: 13, fill: INK });
  p.text(375, 288, "all the old ones from cache", { size: 13, fill: INK });
}

/* 2. Prefix hit vs miss --------------------------------------------------- */
function prefixMatch(p) {
  const parts = [
    { label: "tools", w: 70 },
    { label: "system", w: 86 },
    { label: "history", w: 100 },
    { label: "question", w: 88 },
  ];
  const rows = [
    {
      name: "request 1",
      note: "cold start: everything is computed, then saved",
      states: ["new", "new", "new", "new"],
    },
    {
      name: "request 2",
      note: "same start, new question: only the end is computed",
      states: ["hit", "hit", "hit", "new"],
    },
    {
      name: "request 3",
      note: "system prompt edited: that block and all after it miss",
      states: ["hit", "miss", "miss", "miss"],
    },
  ];
  const STYLE = {
    hit: { stroke: SAGE },
    new: { stroke: GOLD },
    miss: { stroke: ROSE, dash: [4, 4] },
  };

  rows.forEach((row, r) => {
    const y = 14 + r * 82;
    p.text(8, y + 22, row.name, { size: 15, fill: INK, anchor: "start", weight: 700 });
    let x = 104;
    parts.forEach((part, i) => {
      const s = STYLE[row.states[i]];
      p.chip(x, y, part.w, 44, part.label, s.stroke, { dash: s.dash });
      x += part.w + 6;
    });
    p.text(104, y + 60, row.note, { size: 13, fill: DIM, anchor: "start" });
  });

  const ly = 274;
  p.chip(104, ly - 9, 18, 18, "", SAGE);
  p.text(128, ly, "cache hit", { size: 13, fill: DIM, anchor: "start" });
  p.chip(212, ly - 9, 18, 18, "", GOLD);
  p.text(236, ly, "computed", { size: 13, fill: DIM, anchor: "start" });
  p.chip(318, ly - 9, 18, 18, "", ROSE, { dash: [3, 3] });
  p.text(342, ly, "recomputed", { size: 13, fill: DIM, anchor: "start" });
}

/* 3. Block hashing (vLLM-style) ------------------------------------------- */
function blockHash(p) {
  const xs = [10, 180, 350];
  const w = 140;
  const blocks = [
    ["A gentle", "breeze stirred"],
    ["the leaves", "as children"],
    ["laughed in", "the distance"],
  ];

  p.text(250, 8, "a prompt, cut into blocks of 4 tokens", { size: 13, fill: DIM });
  xs.forEach((x, i) => {
    p.box(x, 22, w, 50, { stroke: BLUE });
    p.text(x + w / 2, 39, blocks[i][0], { size: 14 });
    p.text(x + w / 2, 58, blocks[i][1], { size: 14 });
    p.arrow(x + w / 2, 74, x + w / 2, 100, { stroke: FAINT });
  });

  const hashes = ["h1 = H(b1)", "h2 = H(h1, b2)", "h3 = H(h2, b3)"];
  xs.forEach((x, i) => {
    p.chip(x, 102, w, 34, hashes[i], GOLD, { size: 14 });
    if (i < 2) p.arrow(x + w + 1, 119, xs[i + 1] - 2, 119, { stroke: GOLD });
  });

  const checks = [
    { label: "h1 matches", stroke: SAGE },
    { label: "h2 matches", stroke: SAGE },
    { label: "h3' differs", stroke: ROSE, dash: [4, 4] },
  ];
  xs.forEach((x, i) => {
    if (i < 2) p.line(x + w / 2, 138, x + w / 2, 206, { stroke: SAGE, dash: [3, 5], sw: 1.1 });
    p.chip(x, 208, w, 36, checks[i].label, checks[i].stroke, { dash: checks[i].dash, size: 14 });
  });
  // Labels sit on top of the dashed links, with a panel-colored backing so the lines don't strike through them.
  p.backing(96, 147, 308, 18);
  p.text(250, 156, "each hash covers the previous hash plus this block's tokens", { size: 13, fill: DIM });
  p.backing(104, 173, 292, 18);
  p.text(250, 182, "a new request that shares the first 8 tokens", { size: 13, fill: DIM });
  p.text(80, 264, "reuse stored K/V", { size: 13, fill: SAGE });
  p.text(250, 264, "reuse stored K/V", { size: 13, fill: SAGE });
  p.text(420, 264, "compute from here", { size: 13, fill: ROSE });
}

/* 4. Radix tree (SGLang-style) --------------------------------------------- */
function radixTree(p) {
  const hw = 18;
  p.text(24, 140, "root", { size: 13, fill: DIM });
  p.chip(12, 156, 24, 20, "", DIM);

  const A = { x: 66, cy: 166, w: 134, label: "system + tools", stroke: SAGE };
  const B = { x: 250, cy: 56, w: 120, label: "chat: user 1", stroke: BLUE };
  const C = { x: 250, cy: 166, w: 120, label: "doc X", stroke: BLUE };
  const D = { x: 250, cy: 276, w: 120, label: "doc Y", stroke: BLUE };
  const E = { x: 396, cy: 56, w: 98, label: "reply, user 2", stroke: GOLD };
  const F = { x: 396, cy: 132, w: 98, label: "question 1", stroke: GOLD };
  const G = { x: 396, cy: 200, w: 98, label: "question 2", stroke: GOLD };
  const H = { x: 396, cy: 276, w: 98, label: "question 3", stroke: FAINT, dash: [4, 4] };

  const draw = (n) => {
    p.chip(n.x, n.cy - hw, n.w, hw * 2, n.label, n.stroke, { dash: n.dash, size: 14, color: n.dash ? DIM : INK });
  };
  const link = (a, b, o) => p.elbow(a.x + a.w + 2, a.cy, b.x - 2, b.cy, o);

  p.arrow(41, 166, 64, 166, { stroke: FAINT });
  [A, B, C, D, E, F, G, H].forEach(draw);
  [B, C, D].forEach((n) => link(A, n));
  link(B, E);
  link(C, F);
  link(C, G);
  link(D, H, { stroke: FAINT, dash: [4, 4] });

  p.text(133, 122, "shared prefix,", { size: 13, fill: SAGE });
  p.text(133, 137, "stored once", { size: 13, fill: SAGE });
  p.text(250, 316, "oldest leaf: evicted first (LRU)", { size: 13, fill: DIM, anchor: "start" });
}

/* 5. A request layout that caches well ------------------------------------- */
function requestLayout(p) {
  const x = 20;
  const w = 280;
  const rows = [
    { y: 14, label: "tools (same order, always)", stroke: SAGE },
    { y: 58, label: "system prompt (frozen)", stroke: SAGE },
    { y: 102, label: "examples + reference docs", stroke: SAGE },
    { y: 184, label: "conversation so far (append only)", stroke: GOLD },
    { y: 228, label: "latest user message", stroke: GOLD },
    { y: 272, label: "timestamps, request IDs, user data", stroke: ROSE },
  ];
  rows.forEach((r) => p.chip(x, r.y, w, 38, r.label, r.stroke));

  const by = 166;
  p.line(8, by, 312, by, { stroke: GOLD, dash: [6, 5], sw: 1.5 });
  p.backing(86, by - 10, 150, 20);
  p.text(161, by, "cache breakpoint", { size: 14, fill: GOLD });

  p.line(318, 14, 318, 140, { stroke: SAGE });
  p.line(312, 14, 318, 14, { stroke: SAGE });
  p.line(312, 140, 318, 140, { stroke: SAGE });
  p.text(332, 62, "same on every", { size: 14, fill: SAGE, anchor: "start" });
  p.text(332, 82, "request", { size: 14, fill: SAGE, anchor: "start" });
  p.text(332, 106, "cached, cheap", { size: 14, fill: INK, anchor: "start" });

  p.line(318, 184, 318, 310, { stroke: GOLD });
  p.line(312, 184, 318, 184, { stroke: GOLD });
  p.line(312, 310, 318, 310, { stroke: GOLD });
  p.text(332, 232, "grows or changes", { size: 14, fill: GOLD, anchor: "start" });
  p.text(332, 252, "each time", { size: 14, fill: GOLD, anchor: "start" });
  p.text(332, 276, "computed fresh", { size: 14, fill: INK, anchor: "start" });
}

export const SCENES = {
  "kv-per-token": {
    w: 500,
    h: 300,
    label: "A row of prompt tokens, each with a key and a value stored in the KV cache. A new token's query reads every key. Prefill fills the cache, decode appends to it.",
    draw: kvPerToken,
  },
  "prefix-match": {
    w: 500,
    h: 290,
    label: "Three requests as blocks: tools, system, history, question. The second reuses the first three blocks. The third edits the system prompt, so everything after it is recomputed.",
    draw: prefixMatch,
  },
  "block-hash": {
    w: 500,
    h: 276,
    label: "A prompt cut into three blocks. Each block's hash includes the previous hash, so a new request matches block by block until the first block that differs.",
    draw: blockHash,
  },
  "radix-tree": {
    w: 500,
    h: 330,
    label: "A radix tree: one shared system and tools node, branching into chats and documents, then individual questions. The oldest leaf is evicted first.",
    draw: radixTree,
  },
  "request-layout": {
    w: 500,
    h: 322,
    label: "A request laid out for caching: tools, system, and reference material first, then a cache breakpoint, then history, the latest message, and per-request data last.",
    draw: requestLayout,
  },
};

export default function CacheSketch({ scene, caption }) {
  const svgRef = useRef(null);
  const def = SCENES[scene];

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !def) return undefined;
    let alive = true;

    const paint = () => {
      if (!alive) return;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      def.draw(pen(svg, rough.svg(svg)));
      svg.dataset.ready = "true";
    };

    // Draw once Kalam is available so text metrics and glyphs match what readers see.
    const fonts = document.fonts;
    if (!fonts?.load) {
      paint();
      return () => {
        alive = false;
      };
    }
    Promise.all([fonts.load("400 15px Kalam"), fonts.load("700 15px Kalam")])
      .catch(() => {})
      .then(paint);
    return () => {
      alive = false;
    };
  }, [def]);

  if (!def) return null;

  return (
    <figure className="not-prose my-8 space-y-3">
      {/* On narrow screens the sketch keeps a readable minimum size and scrolls sideways instead of shrinking its text. */}
      <div className="overflow-x-auto rounded-[3px] border border-white/10 bg-[#0d0d0d] px-2 py-4 sm:px-3">
        <p aria-hidden="true" className="mb-1 text-right text-[10px] tracking-wide text-white/30 sm:hidden">
          swipe to pan
        </p>
        <svg
          ref={svgRef}
          viewBox={"-6 -6 " + (def.w + 12) + " " + (def.h + 12)}
          role="img"
          aria-label={def.label}
          className="block h-auto w-full min-w-[360px] overflow-visible opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100"
          style={{ aspectRatio: (def.w + 12) + " / " + (def.h + 12) }}
        />
      </div>
      {caption ? (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
