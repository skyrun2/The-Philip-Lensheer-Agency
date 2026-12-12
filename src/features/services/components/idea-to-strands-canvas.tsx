"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

interface IdeaToStrandsCanvasProps {
  progress: MotionValue<number>;
  variant?: "dark-tile" | "light-mobile";
  className?: string;
}

interface Point2D {
  x: number;
  y: number;
}

interface ThoughtDot {
  x: number;
  y: number;
  r: number;
  delay: number;
}

interface FlowingRibbon {
  pts: [number, number][];
  delay: number;
  phase: number;
  P: [number, number][];
  cum: number[];
  nx: number[];
  ny: number[];
  totalLen: number;
}

// Monochrome strand palettes matching --token-canvas / --token-ink
const DARK_TILE_STRANDS = [
  "#ffffff",
  "#e5e5e5",
  "#cccccc",
  "#a3a3a3",
  "#808080",
] as const;

const LIGHT_MOBILE_STRANDS = [
  "#000000",
  "#1a1a1a",
  "#333333",
  "#4d4d4d",
  "#666666",
] as const;

const LOOP_SAMPLES = 220;
const CYCLE_SECONDS = 12.6;

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const normalized = clamp((value - edge0) / (edge1 - edge0));
  return normalized * normalized * (3 - 2 * normalized);
}

function easeOut(x: number): number {
  return 1 - Math.pow(1 - clamp(x), 2.2);
}

function easeInOut(x: number): number {
  const t = clamp(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function resamplePolyline(
  points: [number, number][],
  count: number,
  closed = false,
): [number, number][] {
  const src = closed ? [...points, points[0]] : points;
  const segLens = [0];
  let total = 0;

  for (let i = 1; i < src.length; i++) {
    total += Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]);
    segLens.push(total);
  }

  if (total === 0) {
    return Array.from({ length: count }, (): [number, number] => [
      src[0][0],
      src[0][1],
    ]);
  }

  const out: [number, number][] = [];
  for (let k = 0; k < count; k++) {
    const target = (k / (closed ? count : Math.max(1, count - 1))) * total;
    let idx = 0;
    while (idx < segLens.length - 2 && segLens[idx + 1] < target) idx++;
    const d0 = segLens[idx];
    const d1 = segLens[idx + 1];
    const f = d1 > d0 ? (target - d0) / (d1 - d0) : 0;
    out.push([
      lerp(src[idx][0], src[idx + 1][0], f),
      lerp(src[idx][1], src[idx + 1][1], f),
    ]);
  }
  return out;
}

function createThoughtBubbleLoop(): [number, number][] {
  const lobes = [
    { cx: -0.13, cy: -0.03, r: 0.085, a0: Math.PI * 0.65, a1: Math.PI * 1.45 },
    { cx: -0.07, cy: -0.12, r: 0.095, a0: Math.PI * 1.15, a1: Math.PI * 1.85 },
    { cx: 0.04, cy: -0.13, r: 0.1, a0: Math.PI * 1.35, a1: Math.PI * 2.05 },
    { cx: 0.14, cy: -0.05, r: 0.085, a0: -Math.PI * 0.25, a1: Math.PI * 0.45 },
    { cx: 0.09, cy: 0.05, r: 0.08, a0: Math.PI * 0.05, a1: Math.PI * 0.72 },
    { cx: -0.02, cy: 0.07, r: 0.085, a0: Math.PI * 0.22, a1: Math.PI * 0.85 },
  ];

  const raw: [number, number][] = [];
  for (const lobe of lobes) {
    const steps = 22;
    for (let k = 0; k <= steps; k++) {
      const angle = lerp(lobe.a0, lobe.a1, k / steps);
      raw.push([
        lobe.cx + lobe.r * Math.cos(angle),
        lobe.cy + lobe.r * Math.sin(angle),
      ]);
    }
  }
  return resamplePolyline(raw, LOOP_SAMPLES, true);
}

function createLightBulbLoop(): [number, number][] {
  const raw: [number, number][] = [];
  const domeSteps = 90;
  for (let k = 0; k <= domeSteps; k++) {
    const angle = lerp(Math.PI * 0.72, -Math.PI * 1.72, k / domeSteps);
    const radius = 0.155;
    raw.push([radius * Math.cos(angle), -0.085 + radius * Math.sin(angle)]);
  }
  raw.push([0.072, 0.072]);
  raw.push([0.064, 0.115]);
  raw.push([0.058, 0.155]);
  raw.push([0.028, 0.182]);
  raw.push([0.0, 0.188]);
  raw.push([-0.028, 0.182]);
  raw.push([-0.058, 0.155]);
  raw.push([-0.064, 0.115]);
  raw.push([-0.072, 0.072]);

  return resamplePolyline(raw, LOOP_SAMPLES, true);
}

function createBlueprintFrameLoop(): [number, number][] {
  const width = 0.31;
  const height = 0.22;
  const raw: [number, number][] = [];
  const perSide = 36;

  for (let i = 0; i < perSide; i++) {
    const u = i / perSide;
    raw.push([lerp(-width, width, u), -height + Math.sin(u * Math.PI * 3) * 0.003]);
  }
  for (let i = 0; i < perSide; i++) {
    const u = i / perSide;
    raw.push([width + Math.cos(u * Math.PI * 3) * 0.003, lerp(-height, height, u)]);
  }
  for (let i = 0; i < perSide; i++) {
    const u = i / perSide;
    raw.push([lerp(width, -width, u), height - Math.sin(u * Math.PI * 3) * 0.003]);
  }
  for (let i = 0; i < perSide; i++) {
    const u = i / perSide;
    raw.push([-width - Math.cos(u * Math.PI * 3) * 0.003, lerp(height, -height, u)]);
  }

  return resamplePolyline(raw, LOOP_SAMPLES, true);
}

function createFlowingRibbons(): FlowingRibbon[] {
  const configs: Array<{
    pts: [number, number][];
    delay: number;
    phase: number;
  }> = [
    // Top-Left Exit -> canvas y = 0.245, matching TPLA Strands entry
    {
      pts: [
        [-0.25, -0.11],
        [-0.14, -0.17],
        [-0.26, -0.255],
        [-0.54, -0.255],
      ],
      delay: 0.0,
      phase: 0.0,
    },
    // Top-Right Exit -> canvas y = 0.245, matching TPLA Strands entry
    {
      pts: [
        [0.24, 0.04],
        [0.12, -0.11],
        [0.27, -0.255],
        [0.54, -0.255],
      ],
      delay: 0.22,
      phase: 1.2566,
    },
    // Bottom-Left Exit -> canvas y = 0.585, matching TPLA Strands entry
    {
      pts: [
        [-0.22, -0.14],
        [-0.08, -0.02],
        [-0.24, 0.085],
        [-0.54, 0.085],
      ],
      delay: 0.44,
      phase: 2.5132,
    },
    // Bottom-Right Exit -> canvas y = 0.755, matching TPLA Strands entry
    {
      pts: [
        [0.22, 0.13],
        [0.09, 0.21],
        [0.26, 0.255],
        [0.54, 0.255],
      ],
      delay: 0.66,
      phase: 3.7698,
    },
  ];

  return configs.map((cfg) => {
    const P = resamplePolyline(cfg.pts, 280, false);
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 1; i < P.length - 1; i++) {
        P[i][0] = 0.25 * P[i - 1][0] + 0.5 * P[i][0] + 0.25 * P[i + 1][0];
        P[i][1] = 0.25 * P[i - 1][1] + 0.5 * P[i][1] + 0.25 * P[i + 1][1];
      }
    }

    const cum = [0];
    const nx: number[] = [];
    const ny: number[] = [];

    for (let i = 1; i < P.length; i++) {
      cum.push(
        cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]),
      );
    }

    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 3)];
      const b = P[Math.min(P.length - 1, i + 3)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      nx.push(-dy / len);
      ny.push(dx / len);
    }

    return {
      ...cfg,
      P,
      cum,
      nx,
      ny,
      totalLen: cum[cum.length - 1],
    };
  });
}

function project3D(x: number, y: number, zLocal: number, rotProgress: number) {
  let angleY = 0;
  let angleX = 0;
  let zShift = 0;

  if (rotProgress > 0 && rotProgress < 1) {
    const p = easeInOut(rotProgress);
    angleY = lerp(-Math.PI * 1.15, 0, p);
    angleX = Math.sin(p * Math.PI) * 0.36;
    zShift = lerp(-0.55, 0.24, Math.sin(p * Math.PI * 0.85)) * (1 - p);
  }

  const cosY = Math.cos(angleY);
  const sinY = Math.sin(angleY);
  const x1 = x * cosY + zLocal * sinY;
  const z1 = -x * sinY + zLocal * cosY;

  const cosX = Math.cos(angleX);
  const sinX = Math.sin(angleX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX + zShift;

  const fov = 1.45;
  const denom = Math.max(0.35, fov - z2);
  const scale = fov / denom;

  return {
    x: 0.5 + x1 * scale,
    y: 0.5 + y2 * scale,
  };
}

export function IdeaToStrandsCanvas({
  progress,
  variant = "dark-tile",
  className,
}: IdeaToStrandsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const isLightMobile = variant === "light-mobile";
    const palette = isLightMobile ? LIGHT_MOBILE_STRANDS : DARK_TILE_STRANDS;
    const compositeMode: GlobalCompositeOperation = isLightMobile
      ? "source-over"
      : "lighter";

    const bubbleLoop = createThoughtBubbleLoop();
    const bulbLoop = createLightBulbLoop();
    const frameLoop = createBlueprintFrameLoop();
    const flowingRibbons = createFlowingRibbons();

    const thoughtDots: ThoughtDot[] = [
      { x: -0.225, y: 0.195, r: 0.014, delay: 0.15 },
      { x: -0.175, y: 0.145, r: 0.022, delay: 0.32 },
      { x: -0.115, y: 0.095, r: 0.032, delay: 0.48 },
    ];

    const schematicPaths = [
      resamplePolyline(
        [
          [-0.25, -0.13],
          [-0.15, -0.16],
          [-0.06, -0.11],
          [0.02, -0.15],
        ],
        70,
        false,
      ),
      resamplePolyline(
        [
          [-0.08, -0.02],
          [-0.02, -0.07],
          [0.06, -0.04],
          [0.08, 0.04],
          [0.0, 0.08],
          [-0.07, 0.04],
        ],
        80,
        false,
      ),
      resamplePolyline(
        [
          [0.12, -0.13],
          [0.24, -0.13],
          [0.24, -0.03],
          [0.14, -0.03],
        ],
        70,
        false,
      ),
      resamplePolyline(
        [
          [-0.24, 0.11],
          [-0.12, 0.08],
          [0.02, 0.14],
          [0.15, 0.1],
          [0.25, 0.14],
        ],
        85,
        false,
      ),
    ];

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let size = 0;

    const strokeMultiStrand = (
      pts: Point2D[],
      opts: {
        progress?: number;
        startProgress?: number;
        alpha?: number;
        lineWidth?: number;
        spread?: number;
        wiggleAmp?: number;
        wiggleFreq?: number;
        wiggleTime?: number;
        closed?: boolean;
      } = {},
    ) => {
      if (pts.length < 2) return;
      const {
        progress: drawProg = 1,
        startProgress = 0,
        alpha = 0.92,
        lineWidth = 1.35,
        spread = 0.0038,
        wiggleAmp = 0,
        wiggleFreq = 12,
        wiggleTime = 0,
        closed = false,
      } = opts;

      const total = pts.length;
      const iStart = Math.floor(clamp(startProgress) * (total - 1));
      const iEnd = Math.floor(clamp(drawProg) * (total - 1));
      if (iEnd <= iStart) return;

      context.save();
      context.globalCompositeOperation = compositeMode;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.lineWidth = Math.max(1.2, lineWidth * (size / 560));
      context.globalAlpha = alpha;

      const normals: Point2D[] = [];
      for (let i = 0; i < total; i++) {
        const prev = pts[closed ? (i - 2 + total) % total : Math.max(0, i - 2)];
        const next = pts[closed ? (i + 2) % total : Math.min(total - 1, i + 2)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        normals.push({ x: -dy / len, y: dx / len });
      }

      for (let s = 0; s < palette.length; s++) {
        context.strokeStyle = palette[s];
        context.beginPath();
        const strandBias = s - 2;
        const phase = s * 1.2566;

        for (let i = iStart; i <= iEnd; i++) {
          const u = i / (total - 1);
          const wave =
            wiggleAmp *
            Math.sin(u * wiggleFreq * Math.PI - wiggleTime * 3.1 + phase);
          const offset = strandBias * spread + wave;
          const px = (pts[i].x + normals[i].x * offset) * size;
          const py = (pts[i].y + normals[i].y * offset) * size;
          if (i === iStart) context.moveTo(px, py);
          else context.lineTo(px, py);
        }
        context.stroke();
      }
      context.restore();
    };

    const renderFrame = (normalizedProgress: number) => {
      if (size <= 0) return;

      // Reduced motion shows the rich 3D blueprint + emerging ribbons stage
      const t = prefersReducedMotion
        ? 8.9
        : clamp(normalizedProgress) * CYCLE_SECONDS;

      context.globalCompositeOperation = "source-over";
      context.globalAlpha = 1;
      context.clearRect(0, 0, size, size);

      // Stage 1: Thought Bubble & 3 Dots (0.0s - 2.4s)
      const bubbleDraw = easeOut(clamp(t / 1.35));

      // Stage 2: Morph to Light Bulb (2.4s - 4.6s)
      const toBulb = easeInOut(clamp((t - 2.4) / 1.35));
      const bulbGlow = smoothstep(3.1, 3.8, t) * (1 - smoothstep(4.5, 5.1, t));

      // Stage 3: Transition to Blueprint (4.6s - 6.8s)
      const toBlueprint = easeInOut(clamp((t - 4.6) / 1.2));
      const blueprintInteriorAlpha =
        smoothstep(4.9, 5.6, t) * (1 - smoothstep(8.6, 9.3, t));
      const frameAlpha = 1 - smoothstep(8.5, 9.2, t);

      // Stage 4: 3D Rotation from -Z to +Z Axis (6.4s - 8.6s)
      const rot3D = clamp((t - 6.4) / 2.2);

      // A. Main Outer Contour
      if (frameAlpha > 0.005) {
        const morphedContour: Point2D[] = [];
        for (let i = 0; i < LOOP_SAMPLES; i++) {
          const bx = lerp(bubbleLoop[i][0], bulbLoop[i][0], toBulb);
          const by = lerp(bubbleLoop[i][1], bulbLoop[i][1], toBulb);

          const fx = lerp(bx, frameLoop[i][0], toBlueprint);
          const fy = lerp(by, frameLoop[i][1], toBlueprint);

          const jitter =
            (1 - toBlueprint * 0.4) * 0.0022 * Math.sin(i * 0.25 + t * 2.2);
          const proj = project3D(fx + jitter, fy - jitter, 0, rot3D);
          morphedContour.push({ x: proj.x, y: proj.y });
        }

        morphedContour.push(morphedContour[0]);

        strokeMultiStrand(morphedContour, {
          progress: bubbleDraw,
          alpha: 0.94 * frameAlpha,
          lineWidth: 1.45,
          spread: lerp(0.0046, 0.0032, toBlueprint),
          wiggleAmp: lerp(0.0018, 0.0028, toBlueprint) * (1 - rot3D * 0.3),
          wiggleFreq: 14,
          wiggleTime: t,
          closed: true,
        });
      }

      // B. Thought Bubble Trailing Dots
      const dotsVisibility = 1 - smoothstep(2.5, 3.3, t);
      if (dotsVisibility > 0.005) {
        thoughtDots.forEach((dot, idx) => {
          const appear = easeOut(clamp((t - dot.delay) / 0.5));
          if (appear <= 0) return;

          const merge = easeInOut(clamp((t - 2.35 - idx * 0.08) / 0.8));
          const cx = lerp(dot.x, 0, merge);
          const cy =
            lerp(dot.y, 0.14, merge) +
            Math.sin(t * 3.2 + idx * 1.5) * 0.006 * (1 - merge);
          const r = dot.r * appear * (1 - merge * 0.7);

          const dotPts: Point2D[] = [];
          const steps = 36;
          for (let k = 0; k <= steps; k++) {
            const angle = (k / steps) * Math.PI * 2;
            dotPts.push({
              x: 0.5 + cx + r * Math.cos(angle),
              y: 0.5 + cy + r * Math.sin(angle),
            });
          }

          strokeMultiStrand(dotPts, {
            progress: 1,
            alpha: 0.9 * dotsVisibility * (1 - merge),
            lineWidth: 1.3,
            spread: 0.0022,
            wiggleAmp: 0.0008,
            wiggleFreq: 6,
            wiggleTime: t,
            closed: true,
          });
        });
      }

      // C. Light Bulb Filament, Screw Threads & Radiant Rays
      const bulbDetailsAlpha =
        smoothstep(2.6, 3.3, t) * (1 - smoothstep(4.5, 5.05, t));
      if (bulbDetailsAlpha > 0.005) {
        const filamentRaw: [number, number][] = [
          [-0.035, 0.075],
          [-0.025, -0.045],
          [-0.014, -0.072],
          [-0.004, -0.045],
          [0.006, -0.072],
          [0.016, -0.045],
          [0.026, -0.072],
          [0.035, 0.075],
        ];
        const filamentPts = resamplePolyline(filamentRaw, 64, false).map((p) => ({
          x: 0.5 + p[0],
          y: 0.5 + p[1],
        }));

        strokeMultiStrand(filamentPts, {
          progress: easeOut(clamp((t - 2.7) / 0.75)),
          alpha: 0.95 * bulbDetailsAlpha,
          lineWidth: 1.35,
          spread: 0.0026,
          wiggleAmp: 0.0014 * (0.5 + bulbGlow),
          wiggleFreq: 12,
          wiggleTime: t * 1.4,
        });

        [0, 1].forEach((rowIdx) => {
          const yThread = 0.112 + rowIdx * 0.028;
          const threadPts = resamplePolyline(
            [
              [-0.058, yThread],
              [0.058, yThread + 0.006],
            ],
            24,
            false,
          ).map((p) => ({
            x: 0.5 + p[0],
            y: 0.5 + p[1],
          }));
          strokeMultiStrand(threadPts, {
            progress: 1,
            alpha: 0.85 * bulbDetailsAlpha,
            lineWidth: 1.25,
            spread: 0.0018,
          });
        });

        const rayCount = 7;
        for (let r = 0; r < rayCount; r++) {
          const angle = lerp(-Math.PI * 0.88, -Math.PI * 0.12, r / (rayCount - 1));
          const pulse = 0.012 * Math.sin(t * 5.5 + r * 0.9);
          const rIn = 0.185 + pulse;
          const rOut = 0.228 + pulse * 1.4;
          const rayPts: Point2D[] = [
            {
              x: 0.5 + rIn * Math.cos(angle),
              y: 0.5 - 0.085 + rIn * Math.sin(angle),
            },
            {
              x: 0.5 + rOut * Math.cos(angle),
              y: 0.5 - 0.085 + rOut * Math.sin(angle),
            },
          ];
          strokeMultiStrand(rayPts, {
            progress: 1,
            alpha: 0.85 * bulbDetailsAlpha * (0.65 + 0.35 * bulbGlow),
            lineWidth: 1.3,
            spread: 0.002,
          });
        }
      }

      // D. Blueprint Grid, Registration Marks & Squiggling Schematics
      if (blueprintInteriorAlpha > 0.005) {
        const gridAlpha = blueprintInteriorAlpha;

        context.save();
        context.globalCompositeOperation = compositeMode;
        context.strokeStyle = isLightMobile
          ? "rgba(0, 0, 0, 0.22)"
          : "rgba(255, 255, 255, 0.2)";
        context.lineWidth = 0.85;

        const cols = 10;
        const rows = 7;
        const gx = 0.295;
        const gy = 0.205;

        for (let c = 0; c <= cols; c++) {
          const x = lerp(-gx, gx, c / cols);
          context.beginPath();
          for (let step = 0; step <= 16; step++) {
            const y = lerp(-gy, gy, step / 16);
            const p = project3D(x, y, 0, rot3D);
            if (step === 0) context.moveTo(p.x * size, p.y * size);
            else context.lineTo(p.x * size, p.y * size);
          }
          context.globalAlpha = gridAlpha * 0.5;
          context.stroke();
        }

        for (let r = 0; r <= rows; r++) {
          const y = lerp(-gy, gy, r / rows);
          context.beginPath();
          for (let step = 0; step <= 16; step++) {
            const x = lerp(-gx, gx, step / 16);
            const p = project3D(x, y, 0, rot3D);
            if (step === 0) context.moveTo(p.x * size, p.y * size);
            else context.lineTo(p.x * size, p.y * size);
          }
          context.globalAlpha = gridAlpha * 0.5;
          context.stroke();
        }

        const corners: [number, number][] = [
          [-0.275, -0.185],
          [0.275, -0.185],
          [0.275, 0.185],
          [-0.275, 0.185],
        ];
        context.strokeStyle = isLightMobile ? "#262626" : "#d4d4d4";
        context.lineWidth = 1.1;
        context.globalAlpha = gridAlpha * 0.72;
        for (const [cx, cy] of corners) {
          const p1 = project3D(cx - 0.015, cy, 0.018, rot3D);
          const p2 = project3D(cx + 0.015, cy, 0.018, rot3D);
          const p3 = project3D(cx, cy - 0.015, 0.018, rot3D);
          const p4 = project3D(cx, cy + 0.015, 0.018, rot3D);
          context.beginPath();
          context.moveTo(p1.x * size, p1.y * size);
          context.lineTo(p2.x * size, p2.y * size);
          context.moveTo(p3.x * size, p3.y * size);
          context.lineTo(p4.x * size, p4.y * size);
          context.stroke();
        }
        context.restore();

        const squiggleBoost = 1 + smoothstep(5.4, 7.2, t) * 1.4;
        schematicPaths.forEach((rawPath, idx) => {
          const projected: Point2D[] = rawPath.map((pt, k) => {
            const u = k / (rawPath.length - 1);
            const sqX =
              0.007 * squiggleBoost * Math.sin(u * 16 + t * 4.4 + idx * 1.7);
            const sqY =
              0.011 * squiggleBoost * Math.cos(u * 19 - t * 5.1 + idx * 2.3);
            const zOff =
              0.014 * Math.sin(u * Math.PI) * (idx % 2 === 0 ? 1 : -1);
            const p = project3D(pt[0] + sqX, pt[1] + sqY, zOff, rot3D);
            return { x: p.x, y: p.y };
          });

          strokeMultiStrand(projected, {
            progress: easeOut(clamp((t - 4.95 - idx * 0.08) / 0.7)),
            alpha: 0.92 * gridAlpha,
            lineWidth: 1.4,
            spread: 0.0036,
            wiggleAmp: 0.0045 * squiggleBoost,
            wiggleFreq: 18,
            wiggleTime: t * 1.3,
          });
        });
      }

      // E. Ribbons Crawl Out & Exit Off-Screen (2 Left, 2 Right) into Brand Design
      if (t >= 8.4) {
        context.save();
        context.globalCompositeOperation = compositeMode;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.lineWidth = Math.max(1.3, 1.45 * (size / 560));
        context.globalAlpha = 0.95;

        flowingRibbons.forEach((rib) => {
          const elapsed = t - 8.45 - rib.delay;
          if (elapsed <= 0) return;

          const headS = rib.totalLen * easeOut(clamp(elapsed / 1.85));
          const tailS = rib.totalLen * easeInOut(clamp((elapsed - 1.15) / 1.95));
          if (tailS >= rib.totalLen) return;

          for (let s = 0; s < palette.length; s++) {
            context.strokeStyle = palette[s];
            context.beginPath();
            let started = false;
            const ph = s * 1.2566 + rib.phase;

            for (let k = 0; k < rib.P.length; k++) {
              const p = rib.cum[k];
              if (p < tailS) continue;
              if (p > headS) break;

              const u = p / rib.totalLen;
              const rootTight = 1 - smoothstep(0.0, 0.25, u);
              const braidEnv =
                smoothstep(0.15, 0.35, u) * (1 - smoothstep(0.65, 0.88, u));
              const edgeFan = smoothstep(0.72, 1.0, u);

              const off =
                (s - 2) * (0.0045 * rootTight + 0.034 * edgeFan) +
                0.008 * edgeFan * Math.sin(u * 18 - t * 0.9 + s * 1.3) +
                braidEnv * 0.014 * Math.sin(u * 75 - t * 3.2 + ph) +
                0.0025 * rootTight * Math.sin(u * 40 - t * 2.5 + ph);

              const px = (0.5 + rib.P[k][0] + rib.nx[k] * off) * size;
              const py = (0.5 + rib.P[k][1] + rib.ny[k] * off) * size;

              if (!started) {
                context.moveTo(px, py);
                started = true;
              } else {
                context.lineTo(px, py);
              }
            }
            context.stroke();
          }
        });

        context.restore();
      }
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      size = Math.max(rect.width, rect.height);
      if (size <= 0) return;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFrame(progress.get());
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);

    let rafPending = false;
    const unsubscribe = progress.on("change", () => {
      if (size <= 0 || rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(() => {
        rafPending = false;
        renderFrame(progress.get());
      });
    });

    return () => {
      resizeObserver.disconnect();
      unsubscribe();
    };
  }, [progress, variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Scroll-animated sequence from idea to blueprint and flowing brand strands"
      className={className}
    />
  );
}