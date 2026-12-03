"use client";

import { useEffect, useId, useRef, useState } from "react";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";

const FONT = "Kalam, 'Comic Sans MS', cursive";

const config = {
  startOnLoad: false,
  look: "handDrawn",
  handDrawnSeed: 7,
  theme: "base",
  securityLevel: "strict",
  fontFamily: FONT,
  flowchart: { curve: "basis", padding: 14, nodeSpacing: 34, rankSpacing: 44, htmlLabels: true },
  sequence: { mirrorActors: false, actorMargin: 40 },
  themeVariables: {
    fontFamily: FONT,
    fontSize: "15px",
    background: "#0A0A0A",
    primaryColor: "#171717",
    primaryTextColor: "#EDEDED",
    primaryBorderColor: "#A3A3A3",
    secondaryColor: "#262626",
    tertiaryColor: "#171717",
    lineColor: "#A3A3A3",
    textColor: "#EDEDED",
    clusterBkg: "#111111",
    clusterBorder: "#525252",
    edgeLabelBackground: "#0A0A0A",
    actorBkg: "#171717",
    actorBorder: "#A3A3A3",
    actorTextColor: "#EDEDED",
    signalColor: "#A3A3A3",
    signalTextColor: "#EDEDED",
    noteBkgColor: "#262626",
    noteTextColor: "#EDEDED",
    noteBorderColor: "#cda059",
    labelBoxBkgColor: "#171717",
    labelTextColor: "#EDEDED",
    loopTextColor: "#EDEDED",
  },
};

let mermaidPromise;
const loadMermaid = () => {
  if (!mermaidPromise) {
    mermaidPromise = import("mermaid").then(async ({ default: mermaid }) => {
      mermaid.initialize(config);
      // Mermaid measures labels while rendering, so the hand-drawn font must be ready first.
      await Promise.all([
        document.fonts.load(`400 15px Kalam`),
        document.fonts.load(`700 15px Kalam`),
      ]).catch(() => {});
      return mermaid;
    });
  }
  return mermaidPromise;
};

let queue = Promise.resolve();

const MAX_HEIGHT = 420;

// Mermaid emits width="100%", which blows tall diagrams up to the column width.
// Pin an explicit size from the viewBox instead: never wider than the drawing,
// never taller than MAX_HEIGHT. CSS max-width keeps it inside narrow screens.
function fitSvg(svg) {
  const match = svg.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"/);
  if (!match) return svg;
  const [w, h] = [parseFloat(match[1]), parseFloat(match[2])];
  const scale = Math.min(1, MAX_HEIGHT / h);
  const width = Math.round(w * scale);
  return svg
    .replace(/<svg([^>]*?)\swidth="[^"]*"/, "<svg$1")
    .replace(/<svg([^>]*?)\sstyle="[^"]*"/, "<svg$1")
    .replace("<svg", `<svg width="${width}" style="max-width:100%;height:auto"`);
}

// An edge "A_B" matches Mermaid's link ids L_A_B_0, L_A_B_1, ...
const edgeMatches = (dataId, key) => dataId === `L_${key}` || dataId.startsWith(`L_${key}_`);
const nodeName = (el, id) => el.id.slice(`${id}-flowchart-`.length).replace(/-\d+$/, "");

function applyStep(root, id, step) {
  const svgEl = root?.querySelector("svg");
  if (!svgEl) return;
  svgEl.classList.toggle("sketch-animating", Boolean(step));
  const nodes = new Set(step?.nodes ?? []);
  const edges = step?.edges ?? [];
  svgEl.querySelectorAll(`g[id^="${id}-flowchart-"]`).forEach((el) => {
    el.classList.toggle("sketch-on", nodes.has(nodeName(el, id)));
  });
  svgEl.querySelectorAll("[data-id^='L_']").forEach((el) => {
    const on = edges.some((key) => edgeMatches(el.getAttribute("data-id"), key));
    el.classList.toggle("sketch-on", on);
    // Edge labels are wrapped one level up; light them with their path.
    el.closest(".edgeLabel")?.classList.toggle("sketch-on", on);
  });
}

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.45,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

export default function SketchDiagram({ chart, caption, steps, interval = 1640 }) {
  const id = `sketch-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const holder = useRef(null);
  const frame = useRef(null);
  const inView = useInView(frame);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const animated = Array.isArray(steps) && steps.length > 0;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!animated || !svg || !playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % steps.length), interval);
    return () => clearTimeout(timer);
  }, [animated, svg, playing, inView, index, steps, interval]);

  useEffect(() => {
    if (animated && svg) applyStep(holder.current, id, steps[index]);
  }, [animated, svg, id, steps, index]);

  useEffect(() => {
    let alive = true;
    // Mermaid is not re-entrant; render diagrams one at a time.
    queue = queue.then(async () => {
      try {
        const mermaid = await loadMermaid();
        const { svg: out } = await mermaid.render(id, chart.trim());
        if (alive) setSvg(fitSvg(out));
      } catch (err) {
        if (alive) setError(String(err?.message || err));
      }
    });
    return () => {
      alive = false;
    };
  }, [chart, id]);

  const stepNote = animated ? steps[index]?.note : null;

  const stepBy = (delta) => {
    setPlaying(false);
    setIndex((i) => (i + delta + steps.length) % steps.length);
  };

  return (
    <figure className="not-prose my-8 space-y-3" ref={frame}>
      <div className="overflow-hidden rounded-[3px] border border-white/10 bg-[#0d0d0d]">
        <div className="overflow-x-auto p-4">
          {error ? (
            <pre className="whitespace-pre-wrap text-xs text-red-300">{error}</pre>
          ) : svg ? (
            <div
              ref={holder}
              className="sketch-diagram flex justify-center"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <div className="h-48 animate-pulse rounded-[3px] bg-white/5" />
          )}
        </div>
        {animated && svg && stepNote && (
          <div className="flex items-start justify-between gap-3 border-t border-white/10 bg-[#0a0a0a] px-4 py-2.5 text-[11px] leading-relaxed text-white/70">
            <p className="min-h-[2.25rem] flex-1" aria-live="polite">
              <span className="mr-2 font-mono text-[10px] text-[#cda059]">
                {index + 1}/{steps.length}
              </span>
              {stepNote}
            </p>
            <div className="flex shrink-0 items-center gap-1 pt-0.5 font-mono text-[11px] text-white/40">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous step"
                className="px-1 transition-colors hover:text-white"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause steps" : "Play steps"}
                className="px-1 text-[10px] transition-colors hover:text-white"
              >
                {playing ? "pause" : "play"}
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next step"
                className="px-1 transition-colors hover:text-white"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-white/50">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
