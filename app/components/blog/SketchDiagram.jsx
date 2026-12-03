"use client";

import { useEffect, useId, useState } from "react";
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

export default function SketchDiagram({ chart, caption }) {
  const id = `sketch-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    // Mermaid is not re-entrant; render diagrams one at a time.
    queue = queue.then(async () => {
      try {
        const mermaid = await loadMermaid();
        const { svg: out } = await mermaid.render(id, chart.trim());
        if (alive) setSvg(out);
      } catch (err) {
        if (alive) setError(String(err?.message || err));
      }
    });
    return () => {
      alive = false;
    };
  }, [chart, id]);

  return (
    <figure className="not-prose my-8 space-y-3">
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0d0d0d] p-4">
        {error ? (
          <pre className="whitespace-pre-wrap text-xs text-red-300">{error}</pre>
        ) : svg ? (
          <div
            className="sketch-diagram flex justify-center [&_svg]:h-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="h-48 animate-pulse rounded-lg bg-white/5" />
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
