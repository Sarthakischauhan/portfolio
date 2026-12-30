"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import rough from "roughjs";

const INK = "rgb(var(--ink))";
const MID = "rgb(var(--ink) / 0.6)";
const DIM = "rgb(var(--ink) / 0.45)";
const SEED = 29;

function addText(svg, x, y, text, size = 10, fill = MID, anchor = "middle") {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "text");
  el.setAttribute("x", String(x));
  el.setAttribute("y", String(y));
  el.setAttribute("fill", fill);
  el.setAttribute("font-size", String(size));
  el.setAttribute("text-anchor", anchor);
  el.setAttribute("font-family", "var(--font-sans-sans), sans-serif");
  el.textContent = text;
  svg.appendChild(el);
}

function addArrowHead(svg, rc, x, y, angleRad, color = MID, seed = SEED) {
  const len = 7;
  const spread = 0.45;
  svg.appendChild(
    rc.line(
      x - len * Math.cos(angleRad - spread),
      y - len * Math.sin(angleRad - spread),
      x,
      y,
      { stroke: color, strokeWidth: 1.15, roughness: 0.6, seed }
    )
  );
  svg.appendChild(
    rc.line(
      x - len * Math.cos(angleRad + spread),
      y - len * Math.sin(angleRad + spread),
      x,
      y,
      { stroke: color, strokeWidth: 1.15, roughness: 0.6, seed: seed + 1 }
    )
  );
}

function drawHarnessPlate(svg, rc) {
  // Agent harness schematic: task -> [ context | model | limits ] <-> tools -> memory & subagents
  // Outer dashed harness boundary
  svg.appendChild(
    rc.rectangle(136, 20, 212, 114, {
      stroke: DIM,
      strokeWidth: 1,
      strokeLineDash: [5, 5],
      roughness: 1.1,
      seed: SEED,
    })
  );
  addText(svg, 148, 34, "harness", 9, DIM, "start");

  // Task input (left)
  svg.appendChild(
    rc.rectangle(30, 58, 66, 36, {
      stroke: MID,
      strokeWidth: 1.2,
      roughness: 1.3,
      seed: SEED + 1,
    })
  );
  addText(svg, 63, 80, "prompt", 10, MID);

  // Arrow task -> model
  svg.appendChild(rc.line(98, 76, 154, 76, { stroke: MID, strokeWidth: 1.15, roughness: 0.9, seed: SEED + 2 }));
  addArrowHead(svg, rc, 155, 76, 0, MID, SEED + 3);

  // Model core circle
  svg.appendChild(
    rc.circle(188, 76, 54, {
      stroke: INK,
      strokeWidth: 1.35,
      roughness: 1.35,
      seed: SEED + 4,
    })
  );
  addText(svg, 188, 79, "model", 10.5, INK);

  // Tools box inside harness
  svg.appendChild(
    rc.rectangle(268, 56, 66, 40, {
      stroke: INK,
      strokeWidth: 1.25,
      roughness: 1.3,
      seed: SEED + 5,
    })
  );
  addText(svg, 301, 80, "tools", 10.5, INK);

  // Forward arc: model -> tools
  svg.appendChild(
    rc.curve(
      [
        [214, 62],
        [241, 48],
        [266, 62],
      ],
      { stroke: INK, strokeWidth: 1.15, roughness: 0.9, seed: SEED + 6 }
    )
  );
  addArrowHead(svg, rc, 267, 62, 0.4, INK, SEED + 7);

  // Return arc: tools -> model (run loop)
  svg.appendChild(
    rc.curve(
      [
        [266, 92],
        [241, 108],
        [214, 92],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 0.9, seed: SEED + 8 }
    )
  );
  addArrowHead(svg, rc, 213, 92, Math.PI + 0.4, MID, SEED + 9);
  addText(svg, 241, 121, "loop", 9, DIM);

  // Output branches (right): memory & subagents
  svg.appendChild(
    rc.curve(
      [
        [350, 62],
        [378, 46],
        [406, 46],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 0.9, seed: SEED + 10 }
    )
  );
  addArrowHead(svg, rc, 407, 46, 0, MID, SEED + 11);
  svg.appendChild(
    rc.rectangle(412, 30, 74, 30, {
      stroke: MID,
      strokeWidth: 1.15,
      roughness: 1.25,
      seed: SEED + 12,
    })
  );
  addText(svg, 449, 49, "memory", 10, MID);

  svg.appendChild(
    rc.curve(
      [
        [350, 92],
        [378, 108],
        [406, 108],
      ],
      { stroke: MID, strokeWidth: 1.1, roughness: 0.9, seed: SEED + 13 }
    )
  );
  addArrowHead(svg, rc, 407, 108, 0, MID, SEED + 14);
  svg.appendChild(
    rc.rectangle(412, 92, 74, 30, {
      stroke: MID,
      strokeWidth: 1.15,
      roughness: 1.25,
      seed: SEED + 15,
    })
  );
  addText(svg, 449, 111, "subagents", 10, MID);
}

function drawCleanSSPlate(svg, rc) {
  // Messy screenshots stack -> Groq vision classifier -> clean categorized folders
  // Left: messy overlapping screenshot frames
  svg.appendChild(
    rc.rectangle(36, 44, 62, 42, {
      stroke: DIM,
      strokeWidth: 1.05,
      roughness: 1.35,
      seed: SEED + 20,
    })
  );
  svg.appendChild(
    rc.rectangle(50, 56, 62, 42, {
      stroke: MID,
      strokeWidth: 1.15,
      roughness: 1.35,
      seed: SEED + 21,
    })
  );
  svg.appendChild(
    rc.rectangle(64, 68, 62, 42, {
      stroke: INK,
      fill: "#000000",
      fillStyle: "solid",
      strokeWidth: 1.25,
      roughness: 1.3,
      seed: SEED + 22,
    })
  );
  // Little mountain/image glyph inside top screenshot
  svg.appendChild(rc.circle(80, 82, 7, { stroke: MID, strokeWidth: 1, roughness: 0.8, seed: SEED + 23 }));
  svg.appendChild(rc.line(72, 101, 90, 85, { stroke: MID, strokeWidth: 1, roughness: 0.8, seed: SEED + 24 }));
  svg.appendChild(rc.line(90, 85, 114, 101, { stroke: MID, strokeWidth: 1, roughness: 0.8, seed: SEED + 25 }));
  addText(svg, 80, 129, "screenshots", 9.5, DIM);

  // Arrow -> vision model
  svg.appendChild(rc.line(134, 78, 196, 78, { stroke: MID, strokeWidth: 1.15, roughness: 0.9, seed: SEED + 26 }));
  addArrowHead(svg, rc, 197, 78, 0, MID, SEED + 27);

  // Center: Vision AI diamond/lens
  svg.appendChild(
    rc.polygon(
      [
        [248, 36],
        [296, 78],
        [248, 120],
        [200, 78],
      ],
      { stroke: INK, strokeWidth: 1.3, roughness: 1.25, seed: SEED + 28 }
    )
  );
  addText(svg, 248, 75, "vision", 10, INK);
  addText(svg, 248, 89, "groq", 9.5, MID);

  // Fan out to 3 tidy folders
  const folders = [
    { y: 34, label: "receipts" },
    { y: 78, label: "code" },
    { y: 122, label: "notes" },
  ];
  folders.forEach((f, i) => {
    svg.appendChild(
      rc.curve(
        [
          [300, 78],
          [344, 78 + (f.y - 78) * 0.65],
          [388, f.y],
        ],
        { stroke: MID, strokeWidth: 1.05, roughness: 0.9, seed: SEED + 30 + i * 4 }
      )
    );
    addArrowHead(svg, rc, 389, f.y, (f.y - 78) * 0.005, MID, SEED + 31 + i * 4);
    svg.appendChild(
      rc.rectangle(396, f.y - 13, 86, 26, {
        stroke: i === 1 ? INK : MID,
        strokeWidth: 1.15,
        roughness: 1.25,
        seed: SEED + 32 + i * 4,
      })
    );
    addText(svg, 439, f.y + 3.5, f.label, 9.5, i === 1 ? INK : MID);
  });
}

function drawOAuthPlate(svg, rc) {
  // OAuth2 3-party dance: Client <-> Auth Server -> Access Token -> Protected API
  // Client box
  svg.appendChild(
    rc.rectangle(34, 54, 82, 46, {
      stroke: INK,
      strokeWidth: 1.25,
      roughness: 1.3,
      seed: SEED + 50,
    })
  );
  addText(svg, 75, 81, "client", 10.5, INK);

  // Auth Server circle
  svg.appendChild(
    rc.circle(254, 77, 64, {
      stroke: INK,
      strokeWidth: 1.35,
      roughness: 1.3,
      seed: SEED + 51,
    })
  );
  addText(svg, 254, 74, "oauth2", 10.5, INK);
  addText(svg, 254, 88, "server", 9.5, MID);

  // Resource API box
  svg.appendChild(
    rc.rectangle(398, 54, 86, 46, {
      stroke: MID,
      strokeWidth: 1.25,
      roughness: 1.3,
      seed: SEED + 52,
    })
  );
  addText(svg, 441, 81, "api", 10.5, MID);

  // Top arrow: Client -> Auth (code grant)
  svg.appendChild(
    rc.curve(
      [
        [120, 62],
        [170, 40],
        [218, 60],
      ],
      { stroke: MID, strokeWidth: 1.15, roughness: 0.9, seed: SEED + 53 }
    )
  );
  addArrowHead(svg, rc, 219, 60, 0.35, MID, SEED + 54);
  addText(svg, 169, 35, "grant", 9.5, DIM);

  // Bottom arrow: Auth -> Client (token)
  svg.appendChild(
    rc.curve(
      [
        [218, 96],
        [170, 118],
        [120, 96],
      ],
      { stroke: INK, strokeWidth: 1.2, roughness: 0.9, seed: SEED + 55 }
    )
  );
  addArrowHead(svg, rc, 119, 96, Math.PI + 0.35, INK, SEED + 56);
  addText(svg, 169, 130, "token", 9.5, INK);

  // Arrow: Auth -> API (verify / bearer)
  svg.appendChild(
    rc.line(290, 77, 392, 77, {
      stroke: MID,
      strokeWidth: 1.15,
      strokeLineDash: [4, 4],
      roughness: 0.9,
      seed: SEED + 57,
    })
  );
  addArrowHead(svg, rc, 393, 77, 0, MID, SEED + 58);
  addText(svg, 342, 68, "bearer", 9.5, DIM);
}

function drawFallbackPlate(svg, rc) {
  svg.appendChild(
    rc.rectangle(160, 44, 200, 68, {
      stroke: MID,
      strokeWidth: 1.2,
      roughness: 1.3,
      seed: SEED + 70,
    })
  );
  svg.appendChild(rc.line(184, 68, 326, 68, { stroke: INK, strokeWidth: 1.2, roughness: 1, seed: SEED + 71 }));
  svg.appendChild(rc.line(184, 84, 294, 84, { stroke: DIM, strokeWidth: 1.1, roughness: 1, seed: SEED + 72 }));
}

function drawPromptCachePlate(svg, rc) {
  // Prompt cache schematic: [tools | system | history] reused prefix + fresh question -> model -> reply
  svg.appendChild(
    rc.rectangle(34, 46, 236, 62, {
      stroke: DIM,
      strokeWidth: 1,
      strokeLineDash: [5, 5],
      roughness: 1.1,
      seed: SEED + 80,
    })
  );
  addText(svg, 46, 38, "cached prefix", 9, DIM, "start");

  const blocks = [
    { x: 44, w: 54, label: "tools" },
    { x: 104, w: 62, label: "system" },
    { x: 172, w: 88, label: "history" },
  ];
  blocks.forEach((b, i) => {
    svg.appendChild(
      rc.rectangle(b.x, 58, b.w, 38, {
        stroke: INK,
        strokeWidth: 1.25,
        roughness: 1.3,
        seed: SEED + 81 + i,
      })
    );
    addText(svg, b.x + b.w / 2, 81, b.label, 10, INK);
  });

  svg.appendChild(
    rc.rectangle(282, 58, 64, 38, {
      stroke: MID,
      strokeWidth: 1.2,
      strokeLineDash: [4, 4],
      roughness: 1.3,
      seed: SEED + 85,
    })
  );
  addText(svg, 314, 81, "ask", 10, MID);

  svg.appendChild(rc.line(348, 77, 394, 77, { stroke: MID, strokeWidth: 1.15, roughness: 0.9, seed: SEED + 86 }));
  addArrowHead(svg, rc, 395, 77, 0, MID, SEED + 87);

  svg.appendChild(
    rc.circle(430, 77, 56, {
      stroke: INK,
      strokeWidth: 1.35,
      roughness: 1.35,
      seed: SEED + 88,
    })
  );
  addText(svg, 430, 80, "model", 10.5, INK);

  // Reuse arc: saved K/V skip prefill and feed the model directly
  svg.appendChild(
    rc.curve(
      [
        [150, 112],
        [260, 138],
        [410, 108],
      ],
      { stroke: MID, strokeWidth: 1.1, strokeLineDash: [4, 4], roughness: 0.9, seed: SEED + 89 }
    )
  );
  addArrowHead(svg, rc, 411, 106, -1.0, MID, SEED + 90);
  addText(svg, 270, 148, "reuse saved K/V", 9, DIM);
}

const PLATES = {
  "prompt-caching": drawPromptCachePlate,
  "symphony-harness": drawHarnessPlate,
  "cleanSS-groq": drawCleanSSPlate,
  "cant-beat-oauth2": drawOAuthPlate,
};

export default function EssaySketchPlate({ post }) {
  const svgRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !post) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);
    const draw = PLATES[post.slug] || drawFallbackPlate;
    draw(svg, rc);
  }, [post]);

  if (!post) return null;

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block rounded-md border border-ink/[0.08] bg-ink/[0.015] p-5 transition-colors duration-200 hover:border-ink/20 hover:bg-ink/[0.025]"
    >
      <div className="flex items-center justify-between gap-3 pb-3 text-xs text-ink/65">
        <span className="truncate text-ink/75 transition-colors group-hover:text-ink">
          {post.title}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-ink/65 transition-colors group-hover:text-ink">
          <span>Read</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
      <div className="flex items-center justify-center py-2">
        <svg
          ref={svgRef}
          viewBox="0 0 520 152"
          width={520}
          height={152}
          aria-hidden="true"
          className="h-36 w-full overflow-visible sm:h-40"
        />
      </div>
    </Link>
  );
}
