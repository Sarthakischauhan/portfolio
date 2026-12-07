"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import rough from "roughjs";

const INK = "#f2f2f2";
const MID = "#949494";
const DIM = "#525252";
const SEED = 41;

const STAGES = [
  {
    id: "agents",
    label: "agents",
    note: "Built an internal design-system coding agent adopted by 800+ frontend engineers.",
  },
  {
    id: "web",
    label: "web",
    note: "Building production web interfaces, developer tooling, and Tesla Insurance surfaces.",
  },
  {
    id: "scale",
    label: "800+ devs",
    note: "Shipping agentic workflows and microservices used daily across engineering teams.",
  },
];

function TeslaMark({ className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M2.2 5.45C7.3 3.35 16.7 3.35 21.8 5.45L20.9 7.1C16.4 5.35 7.6 5.35 3.1 7.1L2.2 5.45Z" />
      <path d="M4.1 8.55C8.1 7.05 15.9 7.05 19.9 8.55L18.75 10.4C16.55 9.55 14.45 9.4 13.55 9.85L12 20.9L10.45 9.85C9.55 9.4 7.45 9.55 5.25 10.4L4.1 8.55Z" />
    </svg>
  );
}

function addText(svg, x, y, text, fill, weight = "400", size = 10.5) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "text");
  el.setAttribute("x", String(x));
  el.setAttribute("y", String(y));
  el.setAttribute("fill", fill);
  el.setAttribute("font-size", String(size));
  el.setAttribute("font-weight", weight);
  el.setAttribute("text-anchor", "middle");
  el.setAttribute("font-family", "var(--font-geist-sans), sans-serif");
  el.textContent = text;
  svg.appendChild(el);
}

function addArrowHead(svg, rc, x, y, color, seed) {
  svg.appendChild(rc.line(x - 6, y - 3.5, x, y, { stroke: color, strokeWidth: 1.15, roughness: 0.6, seed }));
  svg.appendChild(rc.line(x - 6, y + 3.5, x, y, { stroke: color, strokeWidth: 1.15, roughness: 0.6, seed: seed + 1 }));
}

export default function WorkHighlight() {
  const svgRef = useRef(null);
  const [activeId, setActiveId] = useState("agents");

  const activeStage = STAGES.find((s) => s.id === activeId) || STAGES[0];

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);

    // Node 1: AI agents (left circle/pill)
    const isAgents = activeId === "agents";
    svg.appendChild(
      rc.rectangle(4, 16, 70, 34, {
        stroke: isAgents ? INK : MID,
        strokeWidth: isAgents ? 1.45 : 1.1,
        roughness: 1.25,
        seed: SEED,
      })
    );
    addText(svg, 39, 37, "ai agents", isAgents ? INK : MID, isAgents ? "500" : "400");

    // Arrow 1 -> 2
    svg.appendChild(
      rc.curve(
        [
          [77, 33],
          [92, 29],
          [106, 33],
        ],
        { stroke: DIM, strokeWidth: 1.1, roughness: 0.8, seed: SEED + 2 }
      )
    );
    addArrowHead(svg, rc, 107, 33, DIM, SEED + 3);

    // Node 2: web
    const isWeb = activeId === "web";
    svg.appendChild(
      rc.rectangle(111, 16, 56, 34, {
        stroke: isWeb ? INK : MID,
        strokeWidth: isWeb ? 1.45 : 1.1,
        roughness: 1.25,
        seed: SEED + 5,
      })
    );
    addText(svg, 139, 37, "web", isWeb ? INK : MID, isWeb ? "500" : "400");

    // Arrow 2 -> 3
    svg.appendChild(
      rc.curve(
        [
          [170, 33],
          [185, 37],
          [199, 33],
        ],
        { stroke: DIM, strokeWidth: 1.1, roughness: 0.8, seed: SEED + 7 }
      )
    );
    addArrowHead(svg, rc, 200, 33, DIM, SEED + 8);

    // Node 3: 800+ devs (with subtle double underline / hachure highlight)
    const isScale = activeId === "scale";
    svg.appendChild(
      rc.rectangle(204, 16, 80, 34, {
        stroke: isScale ? INK : MID,
        strokeWidth: isScale ? 1.45 : 1.1,
        fill: isScale ? "rgba(255,255,255,0.06)" : "none",
        fillStyle: "hachure",
        hachureGap: 6,
        roughness: 1.25,
        seed: SEED + 10,
      })
    );
    addText(svg, 244, 37, "800+ devs", isScale ? INK : MID, isScale ? "500" : "400");

    // Subtle hand-drawn loop arc returning from web to ai agents
    svg.appendChild(
      rc.curve(
        [
          [136, 53],
          [88, 65],
          [42, 53],
        ],
        { stroke: DIM, strokeWidth: 0.9, strokeLineDash: [3, 3], roughness: 0.9, seed: SEED + 12 }
      )
    );
  }, [activeId]);

  return (
    <section aria-label="Work" className="w-full space-y-4 font-geist">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium text-white/55">Work</h2>
        <span className="text-xs tabular-nums text-white/40">2024 — present</span>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Brand + role anchor */}
        <div className="flex items-start gap-3">
          <TeslaMark className="mt-0.5 h-5 w-5 shrink-0 text-white/90" />
          <div className="space-y-0.5">
            <a
              href="https://www.tesla.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 text-sm font-medium text-white/95 transition-colors hover:text-white"
            >
              <span>Tesla</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-white/75 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
            </a>
            <div className="text-xs text-white/65">Software Engineer</div>
            <div className="text-[11px] text-white/35">Intern → SWE</div>
          </div>
        </div>

        {/* Interactive Excalidraw micro-diagram */}
        <div className="relative w-full max-w-[290px] sm:w-[290px]">
          <svg
            ref={svgRef}
            viewBox="0 0 290 70"
            width={290}
            height={70}
            aria-hidden="true"
            className="block h-[68px] w-full overflow-visible"
          />
          {/* Invisible interactive hit targets over the 3 roughjs nodes */}
          <div className="absolute inset-0 grid grid-cols-3">
            {STAGES.map((stage) => (
              <button
                key={stage.id}
                type="button"
                aria-label={`${stage.label}: ${stage.note}`}
                aria-pressed={activeId === stage.id}
                onMouseEnter={() => setActiveId(stage.id)}
                onFocus={() => setActiveId(stage.id)}
                onClick={() => setActiveId(stage.id)}
                className="h-full w-full cursor-pointer focus:outline-none"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Crisp single-line impact note */}
      <p className="min-h-[1.25rem] text-xs leading-relaxed text-white/50 text-pretty">
        {activeStage.note}
      </p>
    </section>
  );
}
