"use client";

import { useEffect, useRef, useState } from "react";
import rough from "roughjs";

const INK = "#EDEDED";
const DIM = "#A3A3A3";
const MAIN = "#799e7c";
const BRANCH_A = "#5a9a95";
const BRANCH_B = "#8ca0cc";
const WIRE = "#cda059";
const IDLE_ALPHA = 0.34;

const STEPS = [
  { id: "task", note: "task arrives on main" },
  { id: "fork", note: "fork isolated branches" },
  { id: "work", note: "work in separate windows" },
  { id: "merge", note: "merge short answers back" },
];

const draw = (rc, op, ...args) => {
  try {
    rc[op](...args);
  } catch (err) {
    console.warn("branch sketch skipped", op, err?.message);
  }
};

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return inView;
}

export default function SubagentBranches({ caption, interval = 1900 }) {
  const ref = useRef(null);
  const canvasRef = useRef(null);
  const inView = useInView(ref);
  const [width, setWidth] = useState(480);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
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
    if (!playing || !inView) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % STEPS.length), interval);
    return () => clearTimeout(timer);
  }, [playing, inView, index, interval]);

  const height = 228;
  const padX = 20;
  const usable = Math.max(260, width - padX * 2);
  const xStart = padX + 14;
  const xFork = padX + usable * 0.20;
  const xWork = padX + usable * 0.54;
  const xMerge = padX + usable * 0.84;
  const xEnd = padX + usable - 14;
  const boxW = Math.min(164, usable * 0.38);
  const boxH = 44;

  const yMain = 114;
  const yTop = 48;
  const yBot = 180;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const rc = rough.canvas(canvas);

    const step = STEPS[index].id;
    const taskOn = step === "task" || step === "fork";
    const forkOn = step === "fork" || step === "work";
    const workOn = step === "work";
    const mergeOn = step === "merge";

    // Main parent line across center (git main branch)
    ctx.globalAlpha = taskOn || mergeOn ? 0.95 : 0.45;
    draw(rc, "line", xStart, yMain, xEnd, yMain, {
      stroke: MAIN,
      roughness: 0.9,
      strokeWidth: 2,
      seed: 1,
    });

    const boxLeft = xWork - boxW / 2;
    const boxRight = xWork + boxW / 2;

    // Upper branch (child A)
    ctx.globalAlpha = forkOn || workOn || mergeOn ? 0.9 : IDLE_ALPHA;
    draw(rc, "path", `M ${xFork} ${yMain} Q ${xFork + 20} ${yTop} ${boxLeft} ${yTop}`, {
      stroke: BRANCH_A,
      roughness: 0.9,
      strokeWidth: forkOn ? 2 : 1.4,
      seed: 2,
    });
    draw(rc, "path", `M ${boxRight} ${yTop} Q ${xMerge - 16} ${yTop} ${xMerge} ${yMain}`, {
      stroke: mergeOn ? WIRE : BRANCH_A,
      roughness: 0.9,
      strokeWidth: mergeOn ? 2 : 1.4,
      seed: 3,
    });

    // Lower branch (child B)
    draw(rc, "path", `M ${xFork} ${yMain} Q ${xFork + 20} ${yBot} ${boxLeft} ${yBot}`, {
      stroke: BRANCH_B,
      roughness: 0.9,
      strokeWidth: forkOn ? 2 : 1.4,
      seed: 4,
    });
    draw(rc, "path", `M ${boxRight} ${yBot} Q ${xMerge - 16} ${yBot} ${xMerge} ${yMain}`, {
      stroke: mergeOn ? WIRE : BRANCH_B,
      roughness: 0.9,
      strokeWidth: mergeOn ? 2 : 1.4,
      seed: 5,
    });

    // Child window cards on the branches
    ctx.globalAlpha = workOn || forkOn ? 1 : IDLE_ALPHA;
    draw(rc, "rectangle", boxLeft, yTop - boxH / 2, boxW, boxH, {
      stroke: workOn ? BRANCH_A : "#6f6f6f",
      fill: "#13201f",
      fillStyle: "solid",
      roughness: 1.1,
      strokeWidth: workOn ? 1.8 : 1.1,
      seed: 6,
    });
    draw(rc, "rectangle", boxLeft, yBot - boxH / 2, boxW, boxH, {
      stroke: workOn ? BRANCH_B : "#6f6f6f",
      fill: "#131724",
      fillStyle: "solid",
      roughness: 1.1,
      strokeWidth: workOn ? 1.8 : 1.1,
      seed: 7,
    });

    // Git commit dots on main: start, fork, merge, continue
    const dots = [
      { x: xStart, y: yMain, c: MAIN, on: step === "task" },
      { x: xFork, y: yMain, c: WIRE, on: step === "fork" },
      { x: xMerge, y: yMain, c: WIRE, on: step === "merge" },
      { x: xEnd, y: yMain, c: MAIN, on: step === "merge" },
    ];
    dots.forEach((d, i) => {
      ctx.globalAlpha = d.on ? 1 : 0.6;
      draw(rc, "circle", d.x, d.y, d.on ? 12 : 9, {
        stroke: d.c,
        fill: "#0d0d0d",
        fillStyle: "solid",
        roughness: 0.8,
        strokeWidth: d.on ? 2 : 1.4,
        seed: 20 + i,
      });
    });

    ctx.globalAlpha = 1;
  }, [width, index, xStart, xFork, xWork, xMerge, xEnd, boxW, boxH]);

  const step = STEPS[index].id;

  return (
    <figure className="not-prose my-8 space-y-3">
      <div
        ref={ref}
        onClick={() => {
          setPlaying(false);
          setIndex((i) => (i + 1) % STEPS.length);
        }}
        className="relative cursor-pointer overflow-hidden rounded-[3px] plate border border-white/10 bg-[#0d0d0d]"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ width: "100%", height: "auto", aspectRatio: `${width} / ${height}` }}
        />
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Horizontal git-branch flow showing parent agent forking two subagent branches and merging short answers back"
        >
          <text
            x={xStart}
            y={yMain - 14}
            textAnchor="start"
            fill={MAIN}
            fontFamily="Kalam, cursive"
            fontSize="12"
            fontWeight="700"
            opacity={step === "task" ? 1 : 0.6}
          >
            parent task
          </text>
          <text
            x={xFork}
            y={yMain + 22}
            textAnchor="middle"
            fill={DIM}
            fontFamily="Kalam, cursive"
            fontSize="11.5"
            opacity={step === "fork" ? 1 : 0.6}
          >
            fork
          </text>

          {/* Child A label */}
          <g opacity={step === "work" || step === "fork" ? 1 : IDLE_ALPHA} style={{ transition: "opacity 300ms" }}>
            <text
              x={xWork}
              y={yTop - 4}
              textAnchor="middle"
              fill={BRANCH_A}
              fontFamily="Kalam, cursive"
              fontSize="12.5"
              fontWeight="700"
            >
              child A · inspect auth
            </text>
            <text
              x={xWork}
              y={yTop + 12}
              textAnchor="middle"
              fill={DIM}
              fontFamily="Kalam, cursive"
              fontSize="11"
            >
              reads 40 files in own window
            </text>
          </g>

          {/* Child B label */}
          <g opacity={step === "work" || step === "fork" ? 1 : IDLE_ALPHA} style={{ transition: "opacity 300ms" }}>
            <text
              x={xWork}
              y={yBot - 4}
              textAnchor="middle"
              fill={BRANCH_B}
              fontFamily="Kalam, cursive"
              fontSize="12.5"
              fontWeight="700"
            >
              child B · run tests
            </text>
            <text
              x={xWork}
              y={yBot + 12}
              textAnchor="middle"
              fill={DIM}
              fontFamily="Kalam, cursive"
              fontSize="11"
            >
              runs suite in own window
            </text>
          </g>

          {/* Merge & continue labels */}
          <text
            x={xMerge}
            y={yMain - 14}
            textAnchor="middle"
            fill={WIRE}
            fontFamily="Kalam, cursive"
            fontSize="11.5"
            opacity={step === "merge" ? 1 : 0.6}
          >
            short answers
          </text>
          <text
            x={xEnd}
            y={yMain + 22}
            textAnchor="end"
            fill={MAIN}
            fontFamily="Kalam, cursive"
            fontSize="12"
            fontWeight="700"
            opacity={step === "merge" ? 1 : 0.6}
          >
            parent continues
          </text>
          <rect x={xWork - boxW / 2} y={0} width={boxW} height={height} fill="transparent" />
        </svg>
      </div>
      {caption && (
        <figcaption className="text-center text-[11px] leading-relaxed tracking-wide text-ink/60">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
