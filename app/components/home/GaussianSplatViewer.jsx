"use client";

import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_SPLAT_FILTER,
  PRESET_SCENES,
  loadImageElement,
  runGaussianSplatFilter,
} from "@/app/lib/gaussianSplatFilter";
import { SPLAT_PLACEHOLDER_SRC } from "@/app/lib/splatPlaceholder";

const SPLAT_VERT = `#version 300 es
precision highp float;
precision highp int;

layout(location = 0) in vec2 a_quad;
layout(location = 1) in float a_splatIndex;

uniform sampler2D u_posTex;
uniform sampler2D u_colTex;
uniform sampler2D u_shapeTex;
uniform sampler2D u_metaTex;
uniform int u_texWidth;

uniform mat4 u_viewProj;
uniform vec2 u_viewport;
uniform float u_depthRelief;
uniform float u_splatScale;
uniform float u_time;

out vec2 v_local;
out vec4 v_color;

void main() {
  int idx = int(a_splatIndex + 0.5);
  ivec2 tc = ivec2(idx % u_texWidth, idx / u_texWidth);

  vec4 posData = texelFetch(u_posTex, tc, 0);
  vec4 colData = texelFetch(u_colTex, tc, 0);
  vec4 shapeData = texelFetch(u_shapeTex, tc, 0);
  vec4 metaData = texelFetch(u_metaTex, tc, 0);

  float isSparse = metaData.y < 0.0 ? 1.0 : 0.0;

  vec3 worldPos = vec3(posData.x, posData.y, posData.z * u_depthRelief);
  if (isSparse > 0.5) {
    worldPos.y += sin(u_time * 0.45 + posData.x * 3.1 + posData.z * 2.4) * 0.01;
  }

  vec4 clipCenter = u_viewProj * vec4(worldPos, 1.0);
  if (clipCenter.w <= 0.05) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    v_color = vec4(0.0);
    v_local = vec2(0.0);
    return;
  }

  vec2 ndcCenter = clipCenter.xy / clipCenter.w;

  // 3D surface-aligned tangent basis for projective EWA Gaussian splatting
  float angle = shapeData.z;
  float dzdx = shapeData.w * u_depthRelief;
  float dzdy = metaData.w * u_depthRelief;
  float ca = cos(angle);
  float sa = sin(angle);

  vec3 tMajor = normalize(vec3(ca, sa, ca * dzdx + sa * dzdy));
  vec3 surfNormal = normalize(vec3(-dzdx, -dzdy, 1.0));
  vec3 tMinor = normalize(cross(surfNormal, tMajor));

  float sMaj = shapeData.x * u_splatScale;
  float sMin = shapeData.y * u_splatScale;

  vec4 clipMaj = u_viewProj * vec4(worldPos + tMajor * sMaj, 1.0);
  vec4 clipMin = u_viewProj * vec4(worldPos + tMinor * sMin, 1.0);

  vec2 pxMaj = ((clipMaj.xy / max(0.05, clipMaj.w)) - ndcCenter) * 0.5 * u_viewport;
  vec2 pxMin = ((clipMin.xy / max(0.05, clipMin.w)) - ndcCenter) * 0.5 * u_viewport;

  float lenMaj = length(pxMaj);
  float lenMin = length(pxMin);
  float minPx = 0.8;
  float maxPx = 44.0;

  if (lenMaj < 0.001) {
    pxMaj = vec2(minPx, 0.0);
    lenMaj = minPx;
  }
  vec2 dirMaj = pxMaj / lenMaj;
  vec2 perpMaj = vec2(-dirMaj.y, dirMaj.x);

  if (lenMin < minPx) {
    vec2 dirMin = lenMin > 0.001 ? pxMin / lenMin : perpMaj;
    pxMin = dirMin * minPx;
    lenMin = minPx;
  }

  pxMaj = dirMaj * clamp(lenMaj, minPx, maxPx);
  pxMin = (pxMin / max(0.001, lenMin)) * clamp(lenMin, minPx, maxPx);

  vec2 pxOffset = (a_quad.x * pxMaj + a_quad.y * pxMin) * 2.55;
  vec2 ndcPos = ndcCenter + (pxOffset * 2.0) / u_viewport;

  gl_Position = vec4(ndcPos * clipCenter.w, clipCenter.z, clipCenter.w);

  float l = dot(colData.rgb, vec3(0.2126, 0.7152, 0.0722));
  float mono = pow(clamp(l * 1.14, 0.0, 1.0), 0.92);
  vec3 rgb = vec3(mono);

  float alpha = colData.a;
  if (isSparse > 0.5) {
    rgb = vec3(0.75);
    alpha *= 0.6;
  }

  v_local = a_quad;
  v_color = vec4(rgb, alpha);
}
`;

const SPLAT_FRAG = `#version 300 es
precision highp float;
precision highp int;

in vec2 v_local;
in vec4 v_color;

out vec4 fragColor;

void main() {
  float r2 = dot(v_local, v_local);
  if (r2 > 1.0) discard;
  float gauss = exp(-0.5 * r2 * 6.5025);
  float outAlpha = clamp(v_color.a * gauss, 0.0, 0.98);
  if (outAlpha < 0.005) discard;
  fragColor = vec4(v_color.rgb * outAlpha, outAlpha);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(info);
  }
  return prog;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len;
  xy /= len;
  xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[row] * b0 +
        a[4 + row] * b1 +
        a[8 + row] * b2 +
        a[12 + row] * b3;
    }
  }
  return out;
}

function createFloatTexture(gl, width, height, data) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, data);
  return tex;
}

function sortSplatsBackToFront(xyz, count, viewDir, depthRelief, outSorted, scratch) {
  const BUCKETS = 1024;
  const vx = viewDir[0];
  const vy = viewDir[1];
  const vz = viewDir[2] * depthRelief;

  let minD = Infinity;
  let maxD = -Infinity;
  const depths = scratch.depths;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const d = xyz[i3] * vx + xyz[i3 + 1] * vy + xyz[i3 + 2] * vz;
    depths[i] = d;
    if (d < minD) minD = d;
    if (d > maxD) maxD = d;
  }

  const range = maxD - minD || 1e-5;
  const scale = (BUCKETS - 1) / range;
  const counts = scratch.counts;
  counts.fill(0);

  for (let i = 0; i < count; i++) {
    const b = (BUCKETS - 1 - (depths[i] - minD) * scale) | 0;
    const clamped = b < 0 ? 0 : b >= BUCKETS ? BUCKETS - 1 : b;
    scratch.buckets[i] = clamped;
    counts[clamped]++;
  }

  let acc = 0;
  for (let b = 0; b < BUCKETS; b++) {
    const c = counts[b];
    counts[b] = acc;
    acc += c;
  }

  for (let i = 0; i < count; i++) {
    const b = scratch.buckets[i];
    outSorted[counts[b]++] = i;
  }
}

const SCENE = PRESET_SCENES[0];
const CONFIG = { ...DEFAULT_SPLAT_FILTER, ...SCENE.defaults };

// Loading milestones for the placeholder progress line. The image download reports
// real byte progress; the remaining steps are the real stages of the pipeline.
const PROGRESS = {
  start: 0.04,
  downloaded: 0.4,
  building: 0.45,
  uploaded: 0.92,
  ready: 1,
};

const nextPaint = () =>
  new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });

async function fetchBlobWithProgress(src, onProgress) {
  const res = await fetch(src);
  if (!res.ok) throw new Error("HTTP " + res.status);
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body || !total) return res.blob();
  const reader = res.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress(Math.min(1, received / total));
  }
  return new Blob(chunks, { type: res.headers.get("content-type") || "image/jpeg" });
}

export default function GaussianSplatViewer({ className = "" }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
  const [progress, setProgress] = useState(PROGRESS.start);
  const [stage, setStage] = useState("Loading scene");

  const cameraRef = useRef({
    yaw: 0,
    pitch: 0,
    distance: 2.45,
    targetYaw: 0,
    targetPitch: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: true,
      depth: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setStatus("error");
      return;
    }

    let splatProgram;
    try {
      splatProgram = createProgram(gl, SPLAT_VERT, SPLAT_FRAG);
    } catch {
      setStatus("error");
      return;
    }

    const quadVerts = new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]);

    const splatVao = gl.createVertexArray();
    gl.bindVertexArray(splatVao);

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0]), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);

    gl.bindVertexArray(null);

    const uSplat = {
      posTex: gl.getUniformLocation(splatProgram, "u_posTex"),
      colTex: gl.getUniformLocation(splatProgram, "u_colTex"),
      shapeTex: gl.getUniformLocation(splatProgram, "u_shapeTex"),
      metaTex: gl.getUniformLocation(splatProgram, "u_metaTex"),
      texWidth: gl.getUniformLocation(splatProgram, "u_texWidth"),
      viewProj: gl.getUniformLocation(splatProgram, "u_viewProj"),
      viewport: gl.getUniformLocation(splatProgram, "u_viewport"),
      depthRelief: gl.getUniformLocation(splatProgram, "u_depthRelief"),
      splatScale: gl.getUniformLocation(splatProgram, "u_splatScale"),
      time: gl.getUniformLocation(splatProgram, "u_time"),
    };

    let splatData = null;
    let posTex = null;
    let colTex = null;
    let shapeTex = null;
    let metaTex = null;
    let sortedIndices = null;
    let sortScratch = null;
    let lastSortKey = "";
    let cancelled = false;
    let visible = true;

    let revealed = false;
    const fail = () => {
      if (!cancelled) setStatus("error");
    };
    const onContextLost = (e) => {
      e.preventDefault();
      fail();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const load = async () => {
      let objectUrl = null;
      try {
        let img;
        try {
          const blob = await fetchBlobWithProgress(SCENE.src, (f) => {
            if (!cancelled) {
              setProgress(PROGRESS.start + f * (PROGRESS.downloaded - PROGRESS.start));
            }
          });
          objectUrl = URL.createObjectURL(blob);
          img = await loadImageElement(objectUrl);
        } catch {
          img = await loadImageElement(SCENE.src);
        }
        if (cancelled) return;

        setProgress(PROGRESS.building);
        setStage("Building splats");
        // Let the placeholder paint before the (synchronous) splat build blocks the thread.
        await nextPaint();
        if (cancelled) return;

        const result = runGaussianSplatFilter(img, CONFIG);
        if (cancelled) return;
        splatData = result;

        posTex = createFloatTexture(gl, result.texWidth, result.texHeight, result.posTex);
        colTex = createFloatTexture(gl, result.texWidth, result.texHeight, result.colTex);
        shapeTex = createFloatTexture(gl, result.texWidth, result.texHeight, result.shapeTex);
        metaTex = createFloatTexture(gl, result.texWidth, result.texHeight, result.metaTex);

        sortedIndices = new Float32Array(result.count);
        for (let i = 0; i < result.count; i++) sortedIndices[i] = i;
        sortScratch = {
          depths: new Float32Array(result.count),
          buckets: new Int32Array(result.count),
          counts: new Int32Array(1024),
        };

        gl.bindBuffer(gl.ARRAY_BUFFER, indexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, sortedIndices, gl.DYNAMIC_DRAW);

        setProgress(PROGRESS.uploaded);
        setStage("Almost ready");
      } catch {
        splatData = null;
        fail();
      } finally {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }
    };
    load();

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let lastTs = performance.now();
    let rafId = 0;

    const renderFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const cam = cameraRef.current;
      const damp = 1 - Math.exp(-dt * 8.0);
      cam.yaw += (cam.targetYaw - cam.yaw) * damp;
      cam.pitch += (cam.targetPitch - cam.pitch) * damp;

      const w = canvas.width;
      const h = canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (!splatData || !posTex) return;

      const aspect = w / Math.max(1, h);
      const effectiveDist = aspect < 1.35 ? cam.distance * (1.38 / Math.max(0.75, aspect)) : cam.distance;
      const cosPitch = Math.cos(cam.pitch);
      const eye = [
        Math.sin(cam.yaw) * cosPitch * effectiveDist,
        Math.sin(cam.pitch) * effectiveDist,
        Math.cos(cam.yaw) * cosPitch * effectiveDist,
      ];
      const view = mat4LookAt(eye, [0, 0, 0], [0, 1, 0]);
      const proj = mat4Perspective((44 * Math.PI) / 180, aspect, 0.08, 25);
      const viewProj = mat4Multiply(proj, view);

      const viewDir = [-eye[0] / effectiveDist, -eye[1] / effectiveDist, -eye[2] / effectiveDist];
      const sortKey = `${Math.round(cam.yaw * 42)}_${Math.round(cam.pitch * 42)}`;
      if (sortKey !== lastSortKey && sortedIndices && sortScratch) {
        lastSortKey = sortKey;
        sortSplatsBackToFront(
          splatData.xyz,
          splatData.count,
          viewDir,
          CONFIG.depthRelief,
          sortedIndices,
          sortScratch
        );
        gl.bindBuffer(gl.ARRAY_BUFFER, indexBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, sortedIndices);
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(splatProgram);
      gl.bindVertexArray(splatVao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, posTex);
      gl.uniform1i(uSplat.posTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, colTex);
      gl.uniform1i(uSplat.colTex, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, shapeTex);
      gl.uniform1i(uSplat.shapeTex, 2);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, metaTex);
      gl.uniform1i(uSplat.metaTex, 3);

      gl.uniform1i(uSplat.texWidth, splatData.texWidth);
      gl.uniformMatrix4fv(uSplat.viewProj, false, viewProj);
      gl.uniform2f(uSplat.viewport, w, h);
      gl.uniform1f(uSplat.depthRelief, CONFIG.depthRelief);
      gl.uniform1f(uSplat.splatScale, CONFIG.splatScale);
      gl.uniform1f(uSplat.time, now * 0.001);

      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, splatData.count);

      // First real frame is on screen: fade the loading placeholder out.
      if (!revealed) {
        revealed = true;
        setProgress(PROGRESS.ready);
        setStatus("ready");
      }

      // 3D Gaussian splats only (no wireframe camera frustums or trajectory lines)
      gl.bindVertexArray(null);
    };

    const loop = (now) => {
      if (visible) {
        renderFrame(now);
      } else {
        lastTs = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      ro.disconnect();
      io.disconnect();
      if (posTex) gl.deleteTexture(posTex);
      if (colTex) gl.deleteTexture(colTex);
      if (shapeTex) gl.deleteTexture(shapeTex);
      if (metaTex) gl.deleteTexture(metaTex);
      gl.deleteBuffer(quadBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteVertexArray(splatVao);
      gl.deleteProgram(splatProgram);
    };
  }, []);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const cam = cameraRef.current;
    cam.dragging = true;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
  };

  const handlePointerMove = (e) => {
    const cam = cameraRef.current;
    if (!cam.dragging) return;
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.targetYaw -= dx * 0.0065;
    cam.targetPitch = Math.max(-0.75, Math.min(0.75, cam.targetPitch + dy * 0.0055));
  };

  const handlePointerUp = () => {
    cameraRef.current.dragging = false;
  };

  return (
    <div className="w-full bg-black select-none">
      <div
        ref={containerRef}
        className={`relative w-full overflow-hidden bg-black ${className}`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="3D Gaussian Splatting and SLAM view of San Francisco"
          className="block h-full w-full cursor-grab active:cursor-grabbing touch-none"
        />
        <div
          aria-hidden="true"
          data-splat-loader={status}
          className={"pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none " + (status === "ready" ? "opacity-0" : "opacity-100")}
        >
          {/* Blurred poster: a 48px thumbnail of the photo the splat is built from, inlined so it paints
              immediately. It fills the exact canvas box, so nothing shifts when the splat arrives. */}
          <div className={status === "loading" ? "h-full w-full animate-pulse motion-reduce:animate-none" : "h-full w-full"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SPLAT_PLACEHOLDER_SRC}
              alt=""
              decoding="async"
              className={
                status === "error"
                  ? "h-full w-full scale-105 object-cover opacity-40 blur-md"
                  : "h-full w-full scale-110 object-cover opacity-50 blur-2xl"
              }
            />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 font-geist text-xs text-white/55">
            {status === "error" ? (
              <span>Interactive view unavailable</span>
            ) : (
              <>
                <span>{stage}</span>
                <span className="block h-px w-24 overflow-hidden bg-white/15">
                  <span
                    className="block h-full w-full origin-left bg-white/70 transition-transform duration-500 ease-out motion-reduce:transition-none"
                    style={{ transform: "scaleX(" + progress + ")" }}
                  />
                </span>
              </>
            )}
          </div>
        </div>
        <span role="status" className="sr-only">
          {status === "loading" ? stage : status === "error" ? "3D view unavailable" : "3D scene ready"}
        </span>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.96) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
          style={{
            background: "linear-gradient(to bottom, rgba(0,0,0,0) 0%, #000000 100%)",
          }}
        />
      </div>
      <div
        aria-hidden="true"
        className="mt-4 flex items-center justify-center whitespace-nowrap font-geist text-xs"
      >
        <span className="font-medium text-white/75">SF Skyline</span>
      </div>
    </div>
  );
}
