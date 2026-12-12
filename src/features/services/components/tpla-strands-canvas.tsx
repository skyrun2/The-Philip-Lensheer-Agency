"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

interface TplaStrandsCanvasProps {
  progress: MotionValue<number>;
  className?: string;
}

interface BuiltPath {
  points: [number, number][];
  cumulative: number[];
  normalX: number[];
  normalY: number[];
  length: number;
}

interface StrandSet {
  delay: number;
  mainPath: BuiltPath;
  letterStartDistance: number;
  branchPath?: BuiltPath;
  branchJoinDistance?: number;
}

// Monochrome palette matching --color-canvas (#ffffff) and --color-ink-muted (#666666)
const STRAND_COLORS = [
  "#ffffff",
  "#e5e5e5",
  "#cccccc",
  "#a3a3a3",
  "#808080",
] as const;

const DRAW_DURATION = 4;
const BRANCH_DURATION = 1.5;
// Complete monogram locks cleanly at t = 7.5s (before original fade-out window)
const MAX_TIMELINE_SECONDS = 7.5;

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const normalized = clamp((value - edge0) / (edge1 - edge0));
  return normalized * normalized * (3 - 2 * normalized);
}

function easeOutQuad(x: number): number {
  return 1 - (1 - x) * (1 - x);
}

function easeInOutQuad(x: number): number {
  return x * x * (3 - 2 * x);
}

function createArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  steps: number,
): [number, number][] {
  const points: [number, number][] = [];
  for (let k = 0; k <= steps; k++) {
    const angle = startAngle + ((endAngle - startAngle) * k) / steps;
    points.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
  }
  return points;
}

function resamplePoints(rawPoints: [number, number][]): [number, number][] {
  const resampled: [number, number][] = [];
  for (let idx = 0; idx < rawPoints.length - 1; idx++) {
    const [x0, y0] = rawPoints[idx];
    const [x1, y1] = rawPoints[idx + 1];
    const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.002));
    for (let k = 0; k < steps; k++) {
      resampled.push([
        x0 + ((x1 - x0) * k) / steps,
        y0 + ((y1 - y0) * k) / steps,
      ]);
    }
  }
  resampled.push([...rawPoints[rawPoints.length - 1]]);
  return resampled;
}

function smoothPolyline(
  points: [number, number][],
  radius: number,
  passes: number,
): [number, number][] {
  let current = points;
  for (let pass = 0; pass < passes; pass++) {
    const next = current.map((pt): [number, number] => [pt[0], pt[1]]);
    for (let i = 1; i < current.length - 1; i++) {
      const windowSize = Math.min(radius, i, current.length - 1 - i);
      let sumX = 0;
      let sumY = 0;
      for (let j = i - windowSize; j <= i + windowSize; j++) {
        sumX += current[j][0];
        sumY += current[j][1];
      }
      const count = 2 * windowSize + 1;
      next[i] = [sumX / count, sumY / count];
    }
    current = next;
  }
  return current;
}

function buildPath(rawPoints: [number, number][]): BuiltPath {
  const points = smoothPolyline(resamplePoints(rawPoints), 9, 2);
  const count = points.length;
  const cumulative = [0];
  const normalX: number[] = [];
  const normalY: number[] = [];

  for (let i = 1; i < count; i++) {
    cumulative.push(
      cumulative[i - 1] +
        Math.hypot(
          points[i][0] - points[i - 1][0],
          points[i][1] - points[i - 1][1],
        ),
    );
  }

  for (let i = 0; i < count; i++) {
    const prev = points[Math.max(0, i - 3)];
    const next = points[Math.min(count - 1, i + 3)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const length = Math.hypot(dx, dy) || 1;
    normalX.push(-dy / length);
    normalY.push(dx / length);
  }

  return {
    points,
    cumulative,
    normalX,
    normalY,
    length: cumulative[count - 1],
  };
}

function findNearestDistance(
  builtPath: BuiltPath,
  target: [number, number],
): number {
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  builtPath.points.forEach((pt, idx) => {
    const dist = Math.hypot(pt[0] - target[0], pt[1] - target[1]);
    if (dist < bestDistance) {
      bestDistance = dist;
      bestIndex = idx;
    }
  });
  return builtPath.cumulative[bestIndex];
}

function createStrandSets(): StrandSet[] {
  const specs: Array<{
    delay: number;
    main: [number, number][];
    letterStart: [number, number];
    branchAt?: [number, number];
    branch?: [number, number][];
  }> = [
    {
      delay: 0,
      main: [
        [-0.02, 0.245],
        [0.275, 0.245],
        [0.445, 0.245],
      ],
      letterStart: [0.275, 0.245],
      branchAt: [0.36, 0.245],
      branch: [
        [0.36, 0.245],
        [0.36, 0.415],
      ],
    },
    {
      delay: 0.5,
      main: [
        [1.02, 0.245],
        [0.6, 0.245],
        [0.6, 0.415],
      ],
      letterStart: [0.655, 0.245],
      branchAt: [0.6, 0.335],
      branch: [
        [0.6, 0.335],
        [0.655, 0.335],
        ...createArc(0.655, 0.29, 0.045, Math.PI / 2, -Math.PI / 2, 20).slice(
          1,
        ),
      ],
    },
    {
      delay: 1,
      main: [
        [-0.02, 0.585],
        [0.31, 0.585],
        [0.31, 0.755],
        [0.43, 0.755],
      ],
      letterStart: [0.31, 0.585],
    },
    {
      delay: 1.5,
      main: [
        [1.02, 0.755],
        [0.715, 0.755],
        [0.64, 0.585],
        [0.565, 0.755],
      ],
      letterStart: [0.715, 0.755],
      branchAt: [0.589, 0.7],
      branch: [
        [0.589, 0.7],
        [0.691, 0.7],
      ],
    },
  ];

  return specs.map((spec) => {
    const mainPath = buildPath(spec.main);
    const letterStartDistance = findNearestDistance(mainPath, spec.letterStart);
    const branchPath = spec.branch ? buildPath(spec.branch) : undefined;
    const branchJoinDistance =
      spec.branchAt !== undefined
        ? findNearestDistance(mainPath, spec.branchAt)
        : undefined;

    return {
      delay: spec.delay,
      mainPath,
      letterStartDistance,
      branchPath,
      branchJoinDistance,
    };
  });
}

export function TplaStrandsCanvas({
  progress,
  className,
}: TplaStrandsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const strandSets = createStrandSets();
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let size = 0;

    const traceStrand = (
      builtPath: BuiltPath,
      strandIndex: number,
      startDistance: number,
      endDistance: number,
      computeOffset: (distance: number, index: number) => number,
    ) => {
      context.beginPath();
      let hasStarted = false;
      for (let k = 0; k < builtPath.points.length; k++) {
        const dist = builtPath.cumulative[k];
        if (dist < startDistance) continue;
        if (dist > endDistance) break;
        const offset = computeOffset(dist, strandIndex);
        const x = (builtPath.points[k][0] + builtPath.normalX[k] * offset) * size;
        const y = (builtPath.points[k][1] + builtPath.normalY[k] * offset) * size;
        if (hasStarted) {
          context.lineTo(x, y);
        } else {
          context.moveTo(x, y);
          hasStarted = true;
        }
      }
      context.stroke();
    };

    const renderFrame = (normalizedProgress: number) => {
      if (size <= 0) return;

      const timelineSeconds = prefersReducedMotion
        ? MAX_TIMELINE_SECONDS
        : clamp(normalizedProgress) * MAX_TIMELINE_SECONDS;

      context.clearRect(0, 0, size, size);
      context.globalCompositeOperation = "lighter";
      context.lineWidth = Math.max(1.25, size * 0.0024);
      context.lineCap = "round";
      context.lineJoin = "round";
      context.globalAlpha = 0.92;

      for (const set of strandSets) {
        const drawFraction = clamp((timelineSeconds - set.delay) / DRAW_DURATION);
        if (drawFraction <= 0) continue;

        const letterStart = set.letterStartDistance;
        const headDistance = set.mainPath.length * easeOutQuad(drawFraction);
        const tailDistance =
          letterStart *
          easeInOutQuad(
            clamp((timelineSeconds - set.delay - DRAW_DURATION - 0.2) / 1.8),
          );

        const mainOffset = (distance: number, strandIndex: number) => {
          const fan = 1 - smoothstep(0, 0.22 * letterStart, distance);
          const braidEnvelope =
            smoothstep(0.18 * letterStart, 0.3 * letterStart, distance) *
            (1 - smoothstep(0.58 * letterStart, 0.95 * letterStart, distance));
          const letterLock = smoothstep(
            0.6 * letterStart,
            letterStart,
            distance,
          );
          const phase = strandIndex * 1.2566;

          return (
            (strandIndex - 2) * (0.034 * fan + 0.0052 * letterLock) +
            0.008 *
              fan *
              Math.sin(distance * 18 - timelineSeconds * 0.9 + strandIndex * 1.3) +
            braidEnvelope *
              0.013 *
              Math.sin(distance * 200 - timelineSeconds * 3.2 + phase) +
            0.0012 *
              letterLock *
              Math.sin(distance * 100 - timelineSeconds * 2 + phase)
          );
        };

        for (let i = 0; i < STRAND_COLORS.length; i++) {
          context.strokeStyle = STRAND_COLORS[i];
          traceStrand(set.mainPath, i, tailDistance, headDistance, mainOffset);
        }

        if (set.branchPath && set.branchJoinDistance !== undefined) {
          const joinTime =
            set.delay +
            DRAW_DURATION *
              (1 - Math.sqrt(1 - set.branchJoinDistance / set.mainPath.length));
          const branchFraction = clamp(
            (timelineSeconds - joinTime) / BRANCH_DURATION,
          );

          if (branchFraction > 0) {
            const branchHead =
              set.branchPath.length * (1 - Math.pow(1 - branchFraction, 1.6));
            const branchOffset = (distance: number, strandIndex: number) =>
              (strandIndex - 2) * 0.0052 * smoothstep(0, 0.03, distance) +
              0.0012 *
                Math.sin(
                  distance * 100 - timelineSeconds * 2 + strandIndex * 1.2566,
                );

            for (let i = 0; i < STRAND_COLORS.length; i++) {
              context.strokeStyle = STRAND_COLORS[i];
              traceStrand(set.branchPath, i, 0, branchHead, branchOffset);
            }
          }
        }
      }

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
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
  }, [progress]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Scroll-animated woven strands forming the TPLA monogram"
      className={className}
    />
  );
}