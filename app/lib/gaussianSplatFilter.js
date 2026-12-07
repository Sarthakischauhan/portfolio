/**
 * Image-to-3D Gaussian Splatting + SLAM Reconstruction Filter
 *
 * Converts any 2D image into anisotropic 3D Gaussians (world position, surface
 * slope, tangent orientation, major/minor scale, RGB color, opacity, and SLAM
 * keyframe birth time) by computing multi-scale luminance relief, Sobel
 * structure tensors, edge-aware void culling, and synthetic SLAM poses.
 */

export const DEFAULT_SPLAT_FILTER = {
  density: "high", // "low" | "medium" | "high"
  voidThreshold: 0.21,
  depthRelief: 0.85,
  anisotropy: 1.9,
  splatScale: 0.95,
  edgeDissolve: 0.58,
  renderMode: "splat", // "splat" | "ellipsoid" | "points"
  colorMode: "rgb", // "rgb" | "depth" | "mono"
  showSlam: true,
  autoOrbit: true,
};

export const PRESET_SCENES = [
  {
    id: "sf-skyline",
    label: "SF Skyline",
    caption: "San Francisco Skyline",
    src: "/bw-sf.jpeg",
    defaults: {
      voidThreshold: 0.31,
      depthRelief: 0.88,
      anisotropy: 2.15,
      splatScale: 0.88,
      edgeDissolve: 0.56,
      colorMode: "mono",
    },
  },
  {
    id: "sf-night",
    label: "Little Italy",
    caption: "Little Italy, San Francisco",
    src: "/sf.jpeg",
    defaults: {
      voidThreshold: 0.21,
      depthRelief: 0.82,
      anisotropy: 1.95,
      splatScale: 0.94,
      edgeDissolve: 0.46,
      colorMode: "rgb",
    },
  },
  {
    id: "portrait",
    label: "Portrait",
    caption: "Sarthak Chauhan",
    src: "/D.png",
    defaults: {
      voidThreshold: 0.08,
      depthRelief: 0.68,
      anisotropy: 1.65,
      splatScale: 0.96,
      edgeDissolve: 0.84,
      colorMode: "rgb",
    },
  },
];

const DENSITY_GRID = {
  low: 120,
  medium: 168,
  high: 216,
};

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Loads an image from a URL or object URL and returns an HTMLImageElement.
 */
export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function blurSeparable(src, w, h, radius = 2) {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const kernel = [];
  const sigma = Math.max(0.8, radius * 0.55);
  let sum = 0;
  for (let d = -radius; d <= radius; d++) {
    const v = Math.exp(-(d * d) / (2 * sigma * sigma));
    kernel.push(v);
    sum += v;
  }
  for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;

  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let d = -radius; d <= radius; d++) {
        const sx = Math.min(w - 1, Math.max(0, x + d));
        acc += src[row + sx] * kernel[d + radius];
      }
      tmp[row + x] = acc;
    }
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let d = -radius; d <= radius; d++) {
        const sy = Math.min(h - 1, Math.max(0, y + d));
        acc += tmp[sy * w + x] * kernel[d + radius];
      }
      out[y * w + x] = acc;
    }
  }

  return out;
}

/**
 * Generates synthetic 3D SLAM camera trajectory, pinhole keyframe frustums,
 * covisibility graph, loop closure arc, and dark-void floor reference grid.
 */
export function buildSlamGeometry(aspect = 1) {
  const numKeyframes = 14;
  const keyframes = [];
  const spanX = Math.min(1.58, Math.max(1.02, aspect * 1.12));

  for (let i = 0; i < numKeyframes; i++) {
    const t = i / (numKeyframes - 1);
    const angle = (t - 0.5) * 1.48;
    const x = Math.sin(angle) * spanX * 0.98;
    const y = Math.sin(t * Math.PI * 2.0) * 0.19 - 0.14 + (t - 0.5) * 0.08;
    const z = 0.62 + Math.cos(angle) * 0.34 + Math.sin(t * Math.PI * 3.0) * 0.06;

    const target = [x * 0.18, y * 0.18, -0.04];

    keyframes.push({
      id: i,
      time: t,
      pos: [x, y, z],
      target,
    });
  }

  // Smooth Catmull-Rom trajectory spline
  const pathPoints = [];
  const stepsPerSeg = 12;
  for (let i = 0; i < keyframes.length - 1; i++) {
    const p0 = keyframes[Math.max(0, i - 1)].pos;
    const p1 = keyframes[i].pos;
    const p2 = keyframes[i + 1].pos;
    const p3 = keyframes[Math.min(keyframes.length - 1, i + 2)].pos;
    const t0 = keyframes[i].time;
    const t1 = keyframes[i + 1].time;

    for (let s = 0; s < stepsPerSeg; s++) {
      const u = s / stepsPerSeg;
      const u2 = u * u;
      const u3 = u2 * u;
      const pt = [0, 1, 2].map(
        (k) =>
          0.5 *
          (2 * p1[k] +
            (-p0[k] + p2[k]) * u +
            (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 +
            (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)
      );
      pathPoints.push({ pos: pt, time: t0 + (t1 - t0) * u });
    }
  }
  pathPoints.push({
    pos: keyframes[keyframes.length - 1].pos,
    time: 1.0,
  });

  // Pack line segments: [x, y, z, time, kind] (5 floats per vertex)
  // kind: 0 = trajectory, 1 = keyframe frustum, 2 = covisibility edge, 3 = void floor grid, 4 = loop closure
  const vertices = [];
  const pushSeg = (a, b, time, kind) => {
    vertices.push(a[0], a[1], a[2], time, kind);
    vertices.push(b[0], b[1], b[2], time, kind);
  };

  for (let i = 0; i < pathPoints.length - 1; i++) {
    pushSeg(pathPoints[i].pos, pathPoints[i + 1].pos, pathPoints[i + 1].time, 0);
  }

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const norm = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const addScaled = (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

  const frustumW = 0.056;
  const frustumH = 0.037;
  const frustumD = 0.092;

  for (const kf of keyframes) {
    const fwd = norm(sub(kf.target, kf.pos));
    const right = norm(cross(fwd, [0, 1, 0]));
    const up = norm(cross(right, fwd));

    const center = addScaled(kf.pos, fwd, frustumD);
    const tl = addScaled(addScaled(center, right, -frustumW), up, frustumH);
    const tr = addScaled(addScaled(center, right, frustumW), up, frustumH);
    const br = addScaled(addScaled(center, right, frustumW), up, -frustumH);
    const bl = addScaled(addScaled(center, right, -frustumW), up, -frustumH);

    pushSeg(kf.pos, tl, kf.time, 1);
    pushSeg(kf.pos, tr, kf.time, 1);
    pushSeg(kf.pos, br, kf.time, 1);
    pushSeg(kf.pos, bl, kf.time, 1);
    pushSeg(tl, tr, kf.time, 1);
    pushSeg(tr, br, kf.time, 1);
    pushSeg(br, bl, kf.time, 1);
    pushSeg(bl, tl, kf.time, 1);
  }

  // Local covisibility links
  const covisPairs = [
    [0, 3],
    [2, 5],
    [4, 8],
    [6, 10],
    [8, 12],
    [10, 13],
  ];
  for (const [a, b] of covisPairs) {
    if (keyframes[a] && keyframes[b]) {
      pushSeg(
        keyframes[a].pos,
        keyframes[b].pos,
        Math.max(keyframes[a].time, keyframes[b].time),
        2
      );
    }
  }

  // Long loop-closure arc between early and late keyframes
  const lcStart = keyframes[1].pos;
  const lcEnd = keyframes[12].pos;
  const lcSteps = 20;
  let prevLc = lcStart;
  for (let i = 1; i <= lcSteps; i++) {
    const u = i / lcSteps;
    const arch = Math.sin(u * Math.PI) * 0.28;
    const pt = [
      lcStart[0] + (lcEnd[0] - lcStart[0]) * u,
      lcStart[1] + (lcEnd[1] - lcStart[1]) * u - arch * 0.55,
      lcStart[2] + (lcEnd[2] - lcStart[2]) * u + arch * 0.9,
    ];
    pushSeg(prevLc, pt, keyframes[12].time, 4);
    prevLc = pt;
  }

  // Faint spatial floor reference grid in the dark void
  const floorY = -1.16;
  const gridExtent = 1.95;
  const gridSteps = 8;
  for (let i = -gridSteps; i <= gridSteps; i += 2) {
    const c = (i / gridSteps) * gridExtent;
    pushSeg([c, floorY, -gridExtent * 0.72], [c, floorY, gridExtent * 0.95], 0.0, 3);
    pushSeg([-gridExtent, floorY, c * 0.8 + 0.12], [gridExtent, floorY, c * 0.8 + 0.12], 0.0, 3);
  }

  return {
    keyframes,
    pathPoints,
    lineData: new Float32Array(vertices),
    vertexCount: vertices.length / 5,
  };
}

/**
 * Runs the Gaussian Splatting filter on an HTMLImageElement and returns GPU-ready
 * RGBA32F textures + CPU sorting array + SLAM pose geometry.
 */
export function runGaussianSplatFilter(img, options = {}) {
  const cfg = { ...DEFAULT_SPLAT_FILTER, ...options };
  const maxDim = DENSITY_GRID[cfg.density] || DENSITY_GRID.medium;

  const imgW = img.naturalWidth || img.width || 512;
  const imgH = img.naturalHeight || img.height || 512;
  const aspect = imgW / imgH;

  let w;
  let h;
  if (aspect >= 1) {
    w = maxDim;
    h = Math.max(52, Math.round(maxDim / aspect));
  } else {
    h = maxDim;
    w = Math.max(52, Math.round(maxDim * aspect));
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;

  const total = w * h;
  const lum = new Float32Array(total);
  const sat = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const r = pixels[i * 4] / 255;
    const g = pixels[i * 4 + 1] / 255;
    const b = pixels[i * 4 + 2] / 255;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    lum[i] = l;
    sat[i] = maxC > 0.001 ? (maxC - minC) / maxC : 0;
  }

  // Multi-scale smooth luminance for clean macro 3D relief + local contrast
  const smoothLum = blurSeparable(lum, w, h, 2);
  const macroLum = blurSeparable(smoothLum, w, h, 5);

  // Sobel gradients on luminance
  const gx = new Float32Array(total);
  const gy = new Float32Array(total);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const tl = lum[(y - 1) * w + (x - 1)];
      const tc = lum[(y - 1) * w + x];
      const tr = lum[(y - 1) * w + (x + 1)];
      const ml = lum[y * w + (x - 1)];
      const mr = lum[y * w + (x + 1)];
      const bl = lum[(y + 1) * w + (x - 1)];
      const bc = lum[(y + 1) * w + x];
      const br = lum[(y + 1) * w + (x + 1)];
      gx[idx] = -tl + tr - 2 * ml + 2 * mr - bl + br;
      gy[idx] = -tl - 2 * tc - tr + bl + 2 * bc + br;
    }
  }

  // World-space bounding dimensions
  const worldH = 1.96;
  const worldW = Math.min(2.42, worldH * aspect);
  const cellSize = Math.max(worldW / w, worldH / h);

  // Precompute smooth pseudo-depth field so we can extract 3D surface slopes (dz/dx, dz/dy)
  const depthField = new Float32Array(total);
  for (let y = 0; y < h; y++) {
    const ny = 1 - (y / Math.max(1, h - 1)) * 2;
    for (let x = 0; x < w; x++) {
      const nx = (x / Math.max(1, w - 1)) * 2 - 1;
      const idx = y * w + x;
      const radial = Math.hypot(nx * 0.9, ny * 0.9);
      const edgeMag = Math.min(1, Math.hypot(gx[idx], gy[idx]) * 1.1);
      const perspectiveCue = (1 - ny) * 0.17;
      const radialLift = Math.max(0, 1 - radial * radial) * 0.16;
      const d =
        smoothLum[idx] * 0.44 +
        macroLum[idx] * 0.18 +
        edgeMag * 0.18 +
        perspectiveCue +
        radialLift +
        sat[idx] * 0.14;
      depthField[idx] = Math.max(0, Math.min(1, d));
    }
  }
  const smoothDepth = blurSeparable(depthField, w, h, 2);

  // Packed lists for RGBA32F textures
  const positions = []; // wx, wy, wzUnit, birthTime
  const colors = []; // r, g, b, alpha
  const shapes = []; // scaleMajor, scaleMinor, tangentAngle, dzdx
  const metas = []; // depthNorm, coherence, edgeMag, dzdy (sparse points use coherence < 0)

  const slam = buildSlamGeometry(worldW / worldH);
  const voidCut = cfg.voidThreshold;
  const edgeDissolve = cfg.edgeDissolve;
  const inv2dx = 0.5 / (worldW / Math.max(1, w - 1));
  const inv2dy = 0.5 / (worldH / Math.max(1, h - 1));

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const pIdx = idx * 4;
      const r = pixels[pIdx] / 255;
      const g = pixels[pIdx + 1] / 255;
      const b = pixels[pIdx + 2] / 255;
      const aImg = pixels[pIdx + 3] / 255;
      if (aImg < 0.08) continue;

      const l = lum[idx];
      const s = sat[idx];
      const localContrast = Math.abs(l - macroLum[idx]);

      // 3x3 structure tensor around (x, y)
      let jxx = 0;
      let jyy = 0;
      let jxy = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nIdx = (y + dy) * w + (x + dx);
          const vx = gx[nIdx];
          const vy = gy[nIdx];
          jxx += vx * vx;
          jyy += vy * vy;
          jxy += vx * vy;
        }
      }

      const trace = jxx + jyy;
      const diff = jxx - jyy;
      const root = Math.sqrt(diff * diff + 4 * jxy * jxy);
      const lambda1 = 0.5 * (trace + root);
      const lambda2 = 0.5 * (trace - root);
      const coherence = lambda1 > 1e-5 ? (lambda1 - lambda2) / (lambda1 + lambda2 + 1e-5) : 0;
      const edgeMag = Math.min(1, Math.hypot(gx[idx], gy[idx]) * 1.18);

      // Edge tangent orientation (perpendicular to gradient so Gaussian aligns along edges)
      const gradAngle = 0.5 * Math.atan2(2 * jxy, diff);
      const tangentAngle = gradAngle + Math.PI * 0.5;

      const nx = (x / (w - 1)) * 2 - 1;
      const ny = 1 - (y / (h - 1)) * 2; // +Y up

      // Soft elliptical edge dissolve into #000 void
      const radial = Math.hypot(nx * 0.92, ny * 0.92);
      const dissolveStart = 1.08 - edgeDissolve * 0.54;
      const dissolveMask =
        edgeDissolve <= 0.01
          ? 1
          : Math.max(
              0,
              Math.min(1, 1 - (radial - dissolveStart) / Math.max(0.18, 1.12 - dissolveStart))
            );
      if (dissolveMask <= 0.03) continue;

      // Edge-aware void culling: dissolves flat backgrounds/skies cleanly into #000
      const signal = l * 0.52 + s * 0.24 + edgeMag * 0.58 + localContrast * 0.65;
      if (signal < voidCut) {
        if (hash2(x, y) > 0.012 || l < 0.03) continue;
      }

      // Organic sub-pixel jitter avoids regular grid artifacts
      const jx = (hash2(x + 11.3, y + 7.1) - 0.5) * 0.68 * cellSize;
      const jy = (hash2(x + 3.7, y + 29.4) - 0.5) * 0.68 * cellSize;
      const wx = nx * (worldW * 0.5) + jx;
      const wy = ny * (worldH * 0.5) + jy;

      const depthNorm = smoothDepth[idx];
      const wzUnit = (depthNorm - 0.46) * 0.96;

      // Clamped surface slope (dz/dx, dz/dy) so 3D Gaussian covariance tilts with the surface
      const rawDzDx = (smoothDepth[idx + 1] - smoothDepth[idx - 1]) * 0.96 * inv2dx;
      const rawDzDy = (smoothDepth[(y - 1) * w + x] - smoothDepth[(y + 1) * w + x]) * 0.96 * inv2dy;
      const dzdx = Math.max(-1.6, Math.min(1.6, rawDzDx));
      const dzdy = Math.max(-1.6, Math.min(1.6, rawDzDy));

      // Crisp anisotropic Gaussian scales (1-sigma proportional to cellSize so detail stays razor-sharp)
      const baseScale = cellSize * (0.56 + (1 - edgeMag) * 0.28);
      const anisoRatio = 1 + coherence * (cfg.anisotropy - 1) * 0.92;
      const scaleMajor = baseScale * anisoRatio;
      const scaleMinor = baseScale / Math.max(0.85, Math.sqrt(anisoRatio));

      // Smooth opacity ramp near void boundary (structure & edges hold crisp presence)
      const lumFade = Math.min(1, Math.max(0.14, (signal - voidCut * 0.62) / 0.26));
      const flatCloudDamp = edgeMag < 0.07 && localContrast < 0.06 ? 0.32 : 1.0;
      const alpha = Math.min(
        0.96,
        (0.58 + edgeMag * 0.34 + l * 0.14) * lumFade * dissolveMask * flatCloudDamp * aImg
      );

      // Birth time sweeps smoothly along the SLAM camera sweep
      const birthTime = Math.max(
        0.02,
        Math.min(0.98, (nx + 1) * 0.43 + (1 - depthNorm) * 0.1 + hash2(x * 2.1, y * 1.3) * 0.08)
      );

      positions.push(wx, wy, wzUnit, birthTime);
      colors.push(r, g, b, alpha);
      shapes.push(scaleMajor, scaleMinor, tangentAngle, dzdx);
      metas.push(depthNorm, coherence, edgeMag, dzdy);
    }
  }

  // Sparse 3D SLAM landmark Gaussians floating in the surrounding #000 void
  const sparseCount = 460;
  for (let i = 0; i < sparseCount; i++) {
    const u1 = hash2(i * 1.7, 13.3);
    const u2 = hash2(i * 3.1, 47.9);
    const u3 = hash2(i * 5.3, 91.7);
    const u4 = hash2(i * 7.9, 17.1);

    const sx = (u1 * 2 - 1) * (worldW * 0.94);
    const sy = (u2 * 2 - 1) * (worldH * 0.78);
    const sz = (u3 * 2 - 1) * 0.95 - 0.12;
    const birth = Math.max(0.02, Math.min(0.96, u1 * 0.85 + u4 * 0.12));

    positions.push(sx, sy, sz, birth);
    colors.push(0.68, 0.78, 0.88, 0.12 + u4 * 0.16);
    shapes.push(cellSize * 0.82, cellSize * 0.48, u4 * Math.PI, 0.0);
    // Negative coherence marks sparse void landmarks in the shader
    metas.push(u3, -1.0, 0.1, 0.0);
  }

  const count = positions.length / 4;

  // Pack into fixed-width (256px) RGBA32F textures for WebGL2 texelFetch instancing
  const texWidth = 256;
  const texHeight = Math.max(1, Math.ceil(count / texWidth));
  const texFloats = texWidth * texHeight * 4;

  const posTex = new Float32Array(texFloats);
  const colTex = new Float32Array(texFloats);
  const shapeTex = new Float32Array(texFloats);
  const metaTex = new Float32Array(texFloats);

  posTex.set(positions);
  colTex.set(colors);
  shapeTex.set(shapes);
  metaTex.set(metas);

  // Compact xyz array for O(N) CPU bucket depth sorting
  const xyz = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    xyz[i * 3] = positions[i * 4];
    xyz[i * 3 + 1] = positions[i * 4 + 1];
    xyz[i * 3 + 2] = positions[i * 4 + 2];
  }

  return {
    count,
    aspect,
    gridW: w,
    gridH: h,
    texWidth,
    texHeight,
    posTex,
    colTex,
    shapeTex,
    metaTex,
    xyz,
    slam,
  };
}
