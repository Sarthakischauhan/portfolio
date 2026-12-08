"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import rough from "roughjs";

const INK = "#e5e5e5";
const MID = "#9a9a9a";
const DIM = "#5c5c5c";
const SEED = 17;

function addText(svg, x, y, text, size = 9, fill = MID, anchor = "middle") {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "text");
  el.setAttribute("x", String(x));
  el.setAttribute("y", String(y));
  el.setAttribute("fill", fill);
  el.setAttribute("font-size", String(size));
  el.setAttribute("text-anchor", anchor);
  el.setAttribute("font-family", "var(--font-geist-sans), sans-serif");
  el.textContent = text;
  svg.appendChild(el);
}

function addArrowHead(svg, rc, x, y, angleRad, color = MID, seed = SEED) {
  const len = 6.5;
  const spread = 0.48;
  const x1 = x - len * Math.cos(angleRad - spread);
  const y1 = y - len * Math.sin(angleRad - spread);
  const x2 = x - len * Math.cos(angleRad + spread);
  const y2 = y - len * Math.sin(angleRad + spread);
  svg.appendChild(rc.line(x1, y1, x, y, { stroke: color, strokeWidth: 1.1, roughness: 0.7, seed }));
  svg.appendChild(rc.line(x2, y2, x, y, { stroke: color, strokeWidth: 1.1, roughness: 0.7, seed: seed + 1 }));
}

function drawSymphony(svg, rc) {
  svg.appendChild(
    rc.circle(72, 58, 40, {
      stroke: INK,
      strokeWidth: 1.35,
      roughness: 1.35,
      seed: SEED,
    })
  );
  svg.appendChild(
    rc.curve(
      [
        [58, 60],
        [65, 50],
        [72, 62],
        [79, 52],
        [86, 58],
      ],
      { stroke: INK, strokeWidth: 1.15, roughness: 0.9, seed: SEED + 1 }
    )
  );
  addText(svg, 72, 93, "harness", 8.5, DIM);

  svg.appendChild(
    rc.curve(
      [
        [52, 42],
        [36, 58],
        [50, 74],
      ],
      { stroke: DIM, strokeWidth: 1.05, roughness: 1.0, seed: SEED + 2 }
    )
  );
  addArrowHead(svg, rc, 51, 74, 0.7, DIM, SEED + 3);

  svg.appendChild(
    rc.curve(
      [
        [93, 47],
        [116, 33],
        [140, 31],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 1.0, seed: SEED + 4 }
    )
  );
  addArrowHead(svg, rc, 140, 31, -0.05, MID, SEED + 5);
  svg.appendChild(
    rc.rectangle(144, 18, 38, 25, {
      stroke: INK,
      strokeWidth: 1.2,
      roughness: 1.3,
      seed: SEED + 6,
    })
  );
  svg.appendChild(rc.line(153, 27, 158, 31, { stroke: MID, strokeWidth: 1.15, roughness: 0.6, seed: SEED + 7 }));
  svg.appendChild(rc.line(158, 31, 153, 35, { stroke: MID, strokeWidth: 1.15, roughness: 0.6, seed: SEED + 8 }));
  svg.appendChild(rc.line(161, 35, 170, 35, { stroke: MID, strokeWidth: 1.15, roughness: 0.6, seed: SEED + 9 }));

  svg.appendChild(
    rc.line(94, 59, 142, 60, { stroke: MID, strokeWidth: 1.1, roughness: 1.0, seed: SEED + 10 })
  );
  addArrowHead(svg, rc, 142, 60, 0, MID, SEED + 11);
  svg.appendChild(
    rc.circle(157, 60, 18, { stroke: MID, strokeWidth: 1.15, roughness: 1.25, seed: SEED + 12 })
  );
  svg.appendChild(
    rc.circle(184, 60, 14, { stroke: DIM, strokeWidth: 1.05, roughness: 1.2, seed: SEED + 13 })
  );
  svg.appendChild(rc.line(166, 60, 176, 60, { stroke: DIM, strokeWidth: 1.0, roughness: 0.8, seed: SEED + 14 }));

  svg.appendChild(
    rc.curve(
      [
        [92, 71],
        [116, 85],
        [142, 88],
      ],
      { stroke: DIM, strokeWidth: 1.05, roughness: 1.0, seed: SEED + 15 }
    )
  );
  addArrowHead(svg, rc, 142, 88, 0.1, DIM, SEED + 16);
  svg.appendChild(
    rc.polygon(
      [
        [156, 77],
        [167, 81],
        [165, 92],
        [156, 98],
        [147, 92],
        [145, 81],
      ],
      { stroke: MID, strokeWidth: 1.15, roughness: 1.15, seed: SEED + 17 }
    )
  );
  svg.appendChild(rc.line(152, 88, 155, 91, { stroke: INK, strokeWidth: 1.15, roughness: 0.5, seed: SEED + 18 }));
  svg.appendChild(rc.line(155, 91, 161, 84, { stroke: INK, strokeWidth: 1.15, roughness: 0.5, seed: SEED + 19 }));
}

function drawChatSdk(svg, rc) {
  svg.appendChild(
    rc.rectangle(28, 14, 164, 92, {
      stroke: DIM,
      strokeWidth: 1.1,
      roughness: 1.3,
      seed: SEED + 30,
    })
  );
  svg.appendChild(rc.line(29, 31, 191, 31, { stroke: DIM, strokeWidth: 0.9, roughness: 0.9, seed: SEED + 31 }));
  addText(svg, 56, 25, "<Chat />", 8.5, MID);
  svg.appendChild(rc.circle(172, 22, 3.5, { stroke: DIM, strokeWidth: 0.9, roughness: 0.8, seed: SEED + 32 }));
  svg.appendChild(rc.circle(181, 22, 3.5, { stroke: MID, strokeWidth: 0.9, roughness: 0.8, seed: SEED + 33 }));

  svg.appendChild(
    rc.rectangle(116, 38, 66, 15, {
      stroke: MID,
      strokeWidth: 1.1,
      roughness: 1.25,
      seed: SEED + 34,
    })
  );
  svg.appendChild(rc.line(125, 45.5, 172, 45.5, { stroke: MID, strokeWidth: 1.05, roughness: 0.9, seed: SEED + 35 }));

  svg.appendChild(rc.line(38, 62, 92, 62, { stroke: INK, strokeWidth: 1.2, roughness: 1.0, seed: SEED + 36 }));
  svg.appendChild(rc.line(38, 70, 74, 70, { stroke: MID, strokeWidth: 1.1, roughness: 1.0, seed: SEED + 37 }));
  svg.appendChild(rc.line(80, 66, 80, 74, { stroke: INK, strokeWidth: 1.4, roughness: 0.4, seed: SEED + 38 }));

  svg.appendChild(
    rc.rectangle(104, 58, 78, 38, {
      stroke: INK,
      strokeWidth: 1.2,
      roughness: 1.3,
      seed: SEED + 39,
    })
  );
  svg.appendChild(
    rc.rectangle(114, 79, 8, 11, {
      stroke: MID,
      fill: "rgba(255,255,255,0.12)",
      fillStyle: "solid",
      strokeWidth: 1.0,
      roughness: 0.9,
      seed: SEED + 40,
    })
  );
  svg.appendChild(
    rc.rectangle(128, 72, 8, 18, {
      stroke: INK,
      fill: "rgba(255,255,255,0.2)",
      fillStyle: "solid",
      strokeWidth: 1.05,
      roughness: 0.9,
      seed: SEED + 41,
    })
  );
  svg.appendChild(
    rc.rectangle(142, 66, 8, 24, {
      stroke: INK,
      fill: "rgba(255,255,255,0.26)",
      fillStyle: "solid",
      strokeWidth: 1.1,
      roughness: 0.9,
      seed: SEED + 42,
    })
  );
  svg.appendChild(
    rc.rectangle(156, 74, 8, 16, {
      stroke: MID,
      fill: "rgba(255,255,255,0.14)",
      fillStyle: "solid",
      strokeWidth: 1.0,
      roughness: 0.9,
      seed: SEED + 43,
    })
  );

  addText(svg, 64, 92, "stream", 8.5, DIM);
}

function drawCodeMarkdown(svg, rc) {
  svg.appendChild(
    rc.rectangle(16, 34, 46, 52, {
      stroke: MID,
      strokeWidth: 1.15,
      roughness: 1.3,
      seed: SEED + 60,
    })
  );
  addText(svg, 39, 52, "```ts", 8.5, INK);
  svg.appendChild(rc.line(24, 62, 52, 62, { stroke: DIM, strokeWidth: 1.05, roughness: 0.9, seed: SEED + 61 }));
  svg.appendChild(rc.line(24, 70, 46, 70, { stroke: DIM, strokeWidth: 1.05, roughness: 0.9, seed: SEED + 62 }));
  addText(svg, 39, 82, "```", 8, DIM);

  svg.appendChild(
    rc.curve(
      [
        [66, 60],
        [79, 56],
        [92, 60],
      ],
      { stroke: MID, strokeWidth: 1.15, roughness: 0.9, seed: SEED + 63 }
    )
  );
  addArrowHead(svg, rc, 93, 60, 0.15, MID, SEED + 64);
  addText(svg, 79, 49, "lex", 8, DIM);

  svg.appendChild(
    rc.rectangle(98, 18, 106, 82, {
      stroke: INK,
      strokeWidth: 1.3,
      roughness: 1.35,
      seed: SEED + 65,
    })
  );
  svg.appendChild(rc.line(118, 19, 118, 99, { stroke: DIM, strokeWidth: 0.9, roughness: 0.9, seed: SEED + 66 }));

  addText(svg, 108, 37, "1", 8, DIM);
  addText(svg, 108, 55, "2", 8, INK);
  addText(svg, 108, 73, "3", 8, DIM);
  addText(svg, 108, 90, "4", 8, DIM);

  svg.appendChild(
    rc.rectangle(119, 44, 83, 16, {
      stroke: "none",
      fill: "rgba(255,255,255,0.12)",
      fillStyle: "hachure",
      hachureGap: 4.5,
      roughness: 1.1,
      seed: SEED + 67,
    })
  );
  svg.appendChild(rc.line(119, 44, 119, 60, { stroke: INK, strokeWidth: 2.0, roughness: 0.5, seed: SEED + 68 }));

  svg.appendChild(rc.line(126, 34, 146, 34, { stroke: MID, strokeWidth: 1.2, roughness: 0.8, seed: SEED + 69 }));
  svg.appendChild(rc.line(152, 34, 182, 34, { stroke: DIM, strokeWidth: 1.1, roughness: 0.8, seed: SEED + 70 }));

  svg.appendChild(rc.line(126, 52, 140, 52, { stroke: INK, strokeWidth: 1.35, roughness: 0.8, seed: SEED + 71 }));
  svg.appendChild(rc.line(146, 52, 174, 52, { stroke: INK, strokeWidth: 1.35, roughness: 0.8, seed: SEED + 72 }));
  svg.appendChild(rc.line(180, 52, 194, 52, { stroke: MID, strokeWidth: 1.2, roughness: 0.8, seed: SEED + 73 }));

  svg.appendChild(rc.line(132, 70, 164, 70, { stroke: MID, strokeWidth: 1.1, roughness: 0.8, seed: SEED + 74 }));
  svg.appendChild(rc.line(170, 70, 188, 70, { stroke: DIM, strokeWidth: 1.05, roughness: 0.8, seed: SEED + 75 }));

  svg.appendChild(rc.line(126, 87, 150, 87, { stroke: DIM, strokeWidth: 1.1, roughness: 0.8, seed: SEED + 76 }));
}

const DRAWERS = {
  symphony: drawSymphony,
  "chat-sdk": drawChatSdk,
  "code-markdown": drawCodeMarkdown,
};

const TAGS = {
  symphony: "Agent harness",
  "chat-sdk": "React chat UI",
  "code-markdown": "Code renderer",
};

function ProjectSketchItem({ project }) {
  const svgRef = useRef(null);
  const href = project.href || project.src;
  const external = typeof href === "string" && href.startsWith("http");

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const draw = DRAWERS[project.name] || drawCodeMarkdown;
    draw(svg, rc);
  }, [project.name]);

  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex min-w-0 flex-1 flex-col items-center gap-1.5 py-1 font-geist opacity-85 transition-all duration-200 hover:opacity-100 sm:gap-2"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 220 116"
        width={220}
        height={116}
        aria-hidden="true"
        className="aspect-[220/116] h-auto w-full max-w-[185px] overflow-visible transition-transform duration-200 group-hover:-translate-y-0.5 sm:h-[88px]"
      />
      <div className="flex flex-col items-center gap-0.5 text-center">
        <span className="relative inline-flex items-center whitespace-nowrap text-xs font-medium text-white/90 transition-colors group-hover:text-white sm:text-sm">
          <span>{project.name}</span>
          <ArrowUpRight className="absolute -right-3.5 h-3 w-3 text-white/75 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 sm:-right-4 sm:h-3.5 sm:w-3.5" />
        </span>
        {TAGS[project.name] ? (
          <span className="whitespace-nowrap text-[11px] text-white/40 transition-colors group-hover:text-white/65 sm:text-xs">
            {TAGS[project.name]}
          </span>
        ) : null}
      </div>
    </Link>
  );
}

export default function ProjectSketches({ projects = [] }) {
  return (
    <div className="flex flex-row items-start justify-between gap-2.5 sm:gap-4">
      {projects.map((project) => (
        <ProjectSketchItem key={project.name} project={project} />
      ))}
    </div>
  );
}
