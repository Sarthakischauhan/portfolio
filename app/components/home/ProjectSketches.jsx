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

function drawOsmo(svg, rc) {
  // Left: a spoken question, drawn as a waveform
  const bars = [
    [20, 8],
    [26, 16],
    [32, 26],
    [38, 14],
    [44, 20],
    [50, 9],
  ];
  bars.forEach(([x, h], i) => {
    svg.appendChild(
      rc.line(x, 58 - h / 2, x, 58 + h / 2, {
        stroke: i % 2 ? MID : INK,
        strokeWidth: 1.15,
        roughness: 0.6,
        seed: SEED + 90 + i,
      })
    );
  });
  addText(svg, 35, 93, "voice", 8.5, DIM);

  svg.appendChild(
    rc.curve(
      [
        [56, 58],
        [63, 56],
        [70, 57],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 0.9, seed: SEED + 97 }
    )
  );
  addArrowHead(svg, rc, 70, 57, 0.05, MID, SEED + 98);

  // Center: the orb, with a soft hatched core
  svg.appendChild(
    rc.circle(96, 57, 44, {
      stroke: INK,
      strokeWidth: 1.35,
      roughness: 1.35,
      seed: SEED + 99,
    })
  );
  svg.appendChild(
    rc.circle(96, 57, 24, {
      stroke: MID,
      strokeWidth: 1.05,
      fill: "rgba(255,255,255,0.16)",
      fillStyle: "hachure",
      hachureGap: 3.5,
      roughness: 1.0,
      seed: SEED + 100,
    })
  );
  svg.appendChild(
    rc.arc(96, 57, 58, 58, -0.95, -0.2, false, {
      stroke: DIM,
      strokeWidth: 1.0,
      roughness: 0.8,
      seed: SEED + 101,
    })
  );
  addText(svg, 96, 93, "orb", 8.5, DIM);

  // Delegation: background work fans out to tasks, notes, and calendar
  svg.appendChild(
    rc.curve(
      [
        [116, 46],
        [130, 32],
        [146, 28],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 1.0, seed: SEED + 102 }
    )
  );
  addArrowHead(svg, rc, 146, 28, -0.15, MID, SEED + 103);
  svg.appendChild(
    rc.line(119, 58, 146, 58, { stroke: MID, strokeWidth: 1.1, roughness: 1.0, seed: SEED + 104 })
  );
  addArrowHead(svg, rc, 146, 58, 0, MID, SEED + 105);
  svg.appendChild(
    rc.curve(
      [
        [116, 69],
        [130, 83],
        [146, 88],
      ],
      { stroke: DIM, strokeWidth: 1.05, roughness: 1.0, seed: SEED + 106 }
    )
  );
  addArrowHead(svg, rc, 146, 88, 0.15, DIM, SEED + 107);

  // Task with a check
  svg.appendChild(
    rc.rectangle(150, 16, 44, 22, { stroke: INK, strokeWidth: 1.2, roughness: 1.25, seed: SEED + 108 })
  );
  svg.appendChild(rc.line(156, 27, 159, 30, { stroke: INK, strokeWidth: 1.15, roughness: 0.5, seed: SEED + 109 }));
  svg.appendChild(rc.line(159, 30, 164, 23, { stroke: INK, strokeWidth: 1.15, roughness: 0.5, seed: SEED + 110 }));
  svg.appendChild(rc.line(169, 27, 188, 27, { stroke: MID, strokeWidth: 1.05, roughness: 0.8, seed: SEED + 111 }));

  // Note
  svg.appendChild(
    rc.rectangle(150, 47, 44, 22, { stroke: MID, strokeWidth: 1.1, roughness: 1.25, seed: SEED + 112 })
  );
  svg.appendChild(rc.line(156, 54, 187, 54, { stroke: MID, strokeWidth: 1.05, roughness: 0.8, seed: SEED + 113 }));
  svg.appendChild(rc.line(156, 61, 178, 61, { stroke: DIM, strokeWidth: 1.0, roughness: 0.8, seed: SEED + 114 }));

  // Calendar
  svg.appendChild(
    rc.rectangle(150, 78, 44, 22, { stroke: DIM, strokeWidth: 1.05, roughness: 1.25, seed: SEED + 115 })
  );
  svg.appendChild(rc.line(151, 84, 193, 84, { stroke: DIM, strokeWidth: 0.95, roughness: 0.8, seed: SEED + 116 }));
  svg.appendChild(
    rc.rectangle(166, 88, 11, 8, {
      stroke: MID,
      fill: "rgba(255,255,255,0.18)",
      fillStyle: "solid",
      strokeWidth: 1.0,
      roughness: 0.9,
      seed: SEED + 117,
    })
  );
}

function drawSomnia(svg, rc) {
  // Left: incoming completed agent session cards
  svg.appendChild(
    rc.rectangle(16, 22, 42, 26, {
      stroke: MID,
      strokeWidth: 1.1,
      roughness: 1.25,
      seed: SEED + 60,
    })
  );
  svg.appendChild(rc.line(23, 32, 48, 32, { stroke: MID, strokeWidth: 1.05, roughness: 0.85, seed: SEED + 61 }));
  svg.appendChild(rc.line(23, 40, 41, 40, { stroke: DIM, strokeWidth: 1.0, roughness: 0.85, seed: SEED + 62 }));

  svg.appendChild(
    rc.rectangle(16, 64, 42, 26, {
      stroke: DIM,
      strokeWidth: 1.05,
      roughness: 1.25,
      seed: SEED + 63,
    })
  );
  svg.appendChild(rc.line(23, 74, 48, 74, { stroke: DIM, strokeWidth: 1.0, roughness: 0.85, seed: SEED + 64 }));
  svg.appendChild(rc.line(23, 82, 39, 82, { stroke: DIM, strokeWidth: 1.0, roughness: 0.85, seed: SEED + 65 }));

  // Converging arrows into the dreaming node
  svg.appendChild(
    rc.curve(
      [
        [60, 35],
        [74, 40],
        [85, 48],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 0.95, seed: SEED + 66 }
    )
  );
  addArrowHead(svg, rc, 85, 48, 0.55, MID, SEED + 67);

  svg.appendChild(
    rc.curve(
      [
        [60, 77],
        [74, 72],
        [85, 64],
      ],
      { stroke: DIM, strokeWidth: 1.05, roughness: 0.95, seed: SEED + 68 }
    )
  );
  addArrowHead(svg, rc, 85, 64, -0.55, DIM, SEED + 69);

  // Center: dreaming pass circle + hand-drawn crescent moon + stars
  svg.appendChild(
    rc.circle(110, 56, 44, {
      stroke: INK,
      strokeWidth: 1.35,
      roughness: 1.35,
      seed: SEED + 70,
    })
  );
  svg.appendChild(
    rc.path("M 115 44 A 12 12 0 1 0 115 68 A 9.2 9.2 0 1 1 115 44 Z", {
      stroke: INK,
      strokeWidth: 1.2,
      fill: "rgba(255,255,255,0.16)",
      fillStyle: "hachure",
      hachureGap: 3.5,
      roughness: 0.95,
      seed: SEED + 71,
    })
  );
  // Subtle star glints beside crescent
  svg.appendChild(rc.line(118, 49, 122, 49, { stroke: MID, strokeWidth: 1.0, roughness: 0.4, seed: SEED + 72 }));
  svg.appendChild(rc.line(120, 47, 120, 51, { stroke: MID, strokeWidth: 1.0, roughness: 0.4, seed: SEED + 73 }));
  svg.appendChild(rc.circle(122, 58, 2.2, { stroke: DIM, fill: MID, fillStyle: "solid", strokeWidth: 0.8, roughness: 0.5, seed: SEED + 74 }));
  addText(svg, 110, 93, "dream", 8.5, DIM);

  // Outbound arrow to consolidated durable memory stack
  svg.appendChild(
    rc.curve(
      [
        [134, 56],
        [145, 55],
        [155, 56],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 0.9, seed: SEED + 75 }
    )
  );
  addArrowHead(svg, rc, 155, 56, 0.05, MID, SEED + 76);

  // Right: stacked durable memories & active resume checkpoint
  svg.appendChild(
    rc.rectangle(160, 24, 44, 18, {
      stroke: INK,
      strokeWidth: 1.25,
      fill: "rgba(255,255,255,0.12)",
      fillStyle: "hachure",
      hachureGap: 4.5,
      roughness: 1.25,
      seed: SEED + 77,
    })
  );
  svg.appendChild(rc.line(167, 33, 196, 33, { stroke: INK, strokeWidth: 1.2, roughness: 0.8, seed: SEED + 78 }));

  svg.appendChild(
    rc.rectangle(160, 48, 44, 17, {
      stroke: MID,
      strokeWidth: 1.1,
      roughness: 1.25,
      seed: SEED + 79,
    })
  );
  svg.appendChild(rc.line(167, 56.5, 192, 56.5, { stroke: MID, strokeWidth: 1.05, roughness: 0.8, seed: SEED + 80 }));

  svg.appendChild(
    rc.rectangle(160, 71, 44, 17, {
      stroke: DIM,
      strokeWidth: 1.05,
      roughness: 1.25,
      seed: SEED + 81,
    })
  );
  svg.appendChild(rc.line(167, 79.5, 188, 79.5, { stroke: DIM, strokeWidth: 1.0, roughness: 0.8, seed: SEED + 82 }));
}

const DRAWERS = {
  osmo: drawOsmo,
  symphony: drawSymphony,
  "chat-sdk": drawChatSdk,
  somnia: drawSomnia,
};

const TAGS = {
  osmo: "Voice assistant",
  symphony: "Coding agent",
  "chat-sdk": "React chat UI",
  somnia: "Agent memory",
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
    const draw = DRAWERS[project.name] || drawSomnia;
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
