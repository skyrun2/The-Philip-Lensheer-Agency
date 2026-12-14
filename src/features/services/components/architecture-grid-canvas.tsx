"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

interface ArchitectureGridCanvasProps {
  progress: MotionValue<number>;
  variant?: "dark-tile" | "light-mobile";
  className?: string;
}

interface LayoutNode {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

const DARK_TILE_PALETTE = {
  gridStroke: "rgba(255, 255, 255, 0.14)",
  axisStroke: "rgba(255, 255, 255, 0.34)",
  frameStroke: "#ffffff",
  frameSecondary: "#a3a3a3",
  frameFill: "rgba(255, 255, 255, 0.04)",
  activeFill: "rgba(255, 255, 255, 0.14)",
  textMuted: "rgba(255, 255, 255, 0.55)",
  textBright: "#ffffff",
  cursorFill: "#ffffff",
} as const;

const LIGHT_MOBILE_PALETTE = {
  gridStroke: "rgba(0, 0, 0, 0.14)",
  axisStroke: "rgba(0, 0, 0, 0.32)",
  frameStroke: "#000000",
  frameSecondary: "#525252",
  frameFill: "rgba(0, 0, 0, 0.04)",
  activeFill: "rgba(0, 0, 0, 0.12)",
  textMuted: "rgba(0, 0, 0, 0.55)",
  textBright: "#000000",
  cursorFill: "#000000",
} as const;

// Multi-module Brand Flagship layout (left viewport in Stage 2 & 3)
const FLAGSHIP_NODES: readonly LayoutNode[] = [
  { x: 0.11, y: 0.24, w: 0.36, h: 0.055, label: "NAV / SYSTEM" },
  { x: 0.11, y: 0.315, w: 0.36, h: 0.19, label: "HERO STAGE" },
  { x: 0.11, y: 0.525, w: 0.172, h: 0.125, label: "PRODUCT" },
  { x: 0.298, y: 0.525, w: 0.172, h: 0.125, label: "PROOF" },
  { x: 0.11, y: 0.67, w: 0.36, h: 0.09, label: "CONVERSION" },
];

// Personal / Executive Flagship layout (right viewport in Stage 2 & 3)
const PERSONAL_NODES: readonly LayoutNode[] = [
  { x: 0.55, y: 0.24, w: 0.34, h: 0.055, label: "MONOGRAM" },
  { x: 0.55, y: 0.315, w: 0.155, h: 0.245, label: "PORTRAIT" },
  { x: 0.725, y: 0.315, w: 0.165, h: 0.115, label: "THESIS" },
  { x: 0.725, y: 0.445, w: 0.165, h: 0.115, label: "INDEX" },
  { x: 0.55, y: 0.58, w: 0.34, h: 0.18, label: "EDITORIAL" },
];

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - clamp(x), 3);
}

function easeInOutCubic(x: number): number {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function ArchitectureGridCanvas({
  progress,
  variant = "dark-tile",
  className,
}: ArchitectureGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const palette =
      variant === "light-mobile" ? LIGHT_MOBILE_PALETTE : DARK_TILE_PALETTE;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let size = 0;

    const drawRegistrationCross = (cx: number, cy: number, radius: number) => {
      context.beginPath();
      context.moveTo(cx - radius, cy);
      context.lineTo(cx + radius, cy);
      context.moveTo(cx, cy - radius);
      context.lineTo(cx, cy + radius);
      context.stroke();
    };

    const drawNodeCard = (
      node: LayoutNode,
      revealT: number,
      highlightIntensity: number,
    ) => {
      if (revealT <= 0.005) return;

      const scale = lerp(0.94, 1, revealT);
      const cx = (node.x + node.w / 2) * size;
      const cy = (node.y + node.h / 2) * size;
      const w = node.w * size * scale;
      const h = node.h * size * scale;
      const x = cx - w / 2;
      const y = cy - h / 2;

      context.save();
      context.globalAlpha = revealT;

      // Fill block
      context.fillStyle =
        highlightIntensity > 0.05 ? palette.activeFill : palette.frameFill;
      context.fillRect(x, y, w, h);

      // Border stroke (crisper when active)
      context.strokeStyle =
        highlightIntensity > 0.25 ? palette.frameStroke : palette.frameSecondary;
      context.lineWidth =
        (highlightIntensity > 0.25 ? 1.5 : 1) * Math.max(0.85, size / 560);
      context.strokeRect(x, y, w, h);

      // Subtle internal editorial skeleton lines
      const pad = Math.min(10, w * 0.12);
      if (h > 26 * (size / 560)) {
        context.strokeStyle = palette.axisStroke;
        context.lineWidth = 0.85 * Math.max(0.85, size / 560);
        const lineY = y + h - pad;
        context.beginPath();
        context.moveTo(x + pad, lineY);
        context.lineTo(x + pad + (w - pad * 2) * 0.45, lineY);
        context.stroke();
      }

      context.restore();
    };

    const renderFrame = (rawProgress: number) => {
      if (size <= 0) return;

      const p = prefersReducedMotion ? 0.78 : clamp(rawProgress);

      context.clearRect(0, 0, size, size);

      // Stage 1 (0.0 -> 0.34): Swiss Architectural Grid & Coordinate Axes
      const gridDraw = easeOutCubic(clamp(p / 0.28));
      const margin = 0.075 * size;
      const innerSpan = size - margin * 2;
      const cols = 12;
      const rows = 12;

      if (gridDraw > 0.005) {
        context.save();
        context.strokeStyle = palette.gridStroke;
        context.lineWidth = 0.85 * Math.max(0.85, size / 560);

        for (let c = 0; c <= cols; c++) {
          const x = margin + (c / cols) * innerSpan;
          const lineLen = innerSpan * gridDraw;
          context.beginPath();
          context.moveTo(x, margin);
          context.lineTo(x, margin + lineLen);
          context.stroke();
        }

        for (let r = 0; r <= rows; r++) {
          const y = margin + (r / rows) * innerSpan;
          const lineLen = innerSpan * gridDraw;
          context.beginPath();
          context.moveTo(margin, y);
          context.lineTo(margin + lineLen, y);
          context.stroke();
        }

        // Corner registration crosshairs
        context.strokeStyle = palette.axisStroke;
        context.lineWidth = 1.1 * Math.max(0.85, size / 560);
        const crossR = 5 * (size / 560);
        drawRegistrationCross(margin, margin, crossR);
        drawRegistrationCross(size - margin, margin, crossR);
        drawRegistrationCross(margin, size - margin, crossR);
        drawRegistrationCross(size - margin, size - margin, crossR);
        context.restore();
      }

      // Stage 2 (0.28 -> 0.68): Dual Architecture Viewports (Brand Flagship vs. Personal Site)
      const viewportAppear = easeInOutCubic(clamp((p - 0.24) / 0.24));

      if (viewportAppear > 0.005) {
        context.save();
        context.globalAlpha = viewportAppear;
        context.strokeStyle = palette.frameStroke;
        context.lineWidth = 1.25 * Math.max(0.9, size / 560);

        // Left Viewport Shell: Brand Flagship
        const leftShell = {
          x: 0.092 * size,
          y: 0.165 * size,
          w: 0.396 * size,
          h: 0.63 * size,
        };
        context.strokeRect(leftShell.x, leftShell.y, leftShell.w, leftShell.h);

        // Right Viewport Shell: Personal / Executive Site
        const rightShell = {
          x: 0.532 * size,
          y: 0.165 * size,
          w: 0.376 * size,
          h: 0.63 * size,
        };
        context.strokeRect(rightShell.x, rightShell.y, rightShell.w, rightShell.h);

        // Browser Top Chrome Bars
        const chromeH = 0.042 * size;
        context.strokeStyle = palette.axisStroke;
        context.beginPath();
        context.moveTo(leftShell.x, leftShell.y + chromeH);
        context.lineTo(leftShell.x + leftShell.w, leftShell.y + chromeH);
        context.moveTo(rightShell.x, rightShell.y + chromeH);
        context.lineTo(rightShell.x + rightShell.w, rightShell.y + chromeH);
        context.stroke();

        // Center divider coordinate line between both modes
        context.setLineDash([3, 4]);
        context.strokeStyle = palette.axisStroke;
        context.beginPath();
        context.moveTo(0.51 * size, 0.14 * size);
        context.lineTo(0.51 * size, 0.83 * size);
        context.stroke();
        context.setLineDash([]);
        context.restore();
      }

      // Stage 3 (0.64 -> 1.0): Live Interactive Cursor & DOM Node Illumination
      const interactivePhase = clamp((p - 0.64) / 0.36);
      const allNodes: readonly LayoutNode[] = [...FLAGSHIP_NODES, ...PERSONAL_NODES];

      // Smooth figure-eight / sweep path across both viewports during interactive phase
      const sweepAngle = interactivePhase * Math.PI * 2.15;
      const cursorNormX = lerp(0.24, 0.74, 0.5 - 0.5 * Math.cos(sweepAngle));
      const cursorNormY =
        0.46 + 0.17 * Math.sin(sweepAngle * 1.4 - 0.4);

      allNodes.forEach((node, idx) => {
        const isPersonal = idx >= FLAGSHIP_NODES.length;
        const localIdx = isPersonal ? idx - FLAGSHIP_NODES.length : idx;
        const nodeReveal = easeOutCubic(
          clamp((p - (0.3 + localIdx * 0.045)) / 0.18),
        );

        let highlight = 0;
        if (interactivePhase > 0.02) {
          const ncx = node.x + node.w / 2;
          const ncy = node.y + node.h / 2;
          const dist = Math.hypot(cursorNormX - ncx, cursorNormY - ncy);
          highlight = smoothstep(0.24, 0.04, dist) * smoothstep(0, 0.15, interactivePhase);
        }

        drawNodeCard(node, nodeReveal, highlight);
      });

      // Simulated Precision Pointer in Stage 3
      if (interactivePhase > 0.02) {
        const cursorAlpha = smoothstep(0, 0.16, interactivePhase);
        const cx = cursorNormX * size;
        const cy = cursorNormY * size;
        const pointerSize = 11 * (size / 560);

        context.save();
        context.globalAlpha = cursorAlpha;

        // Magnetic focus ring around pointer
        context.strokeStyle = palette.axisStroke;
        context.lineWidth = 1 * Math.max(0.85, size / 560);
        context.beginPath();
        context.arc(cx, cy, 18 * (size / 560), 0, Math.PI * 2);
        context.stroke();

        // Crisp vector cursor arrow
        context.fillStyle = palette.cursorFill;
        context.beginPath();
        context.moveTo(cx, cy);
        context.lineTo(cx, cy + pointerSize * 1.35);
        context.lineTo(cx + pointerSize * 0.42, cy + pointerSize * 0.98);
        context.lineTo(cx + pointerSize * 0.96, cy + pointerSize * 0.92);
        context.closePath();
        context.fill();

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
      aria-label="Scroll-animated architectural grid illustrating brand flagship and personal website engineering"
      className={className}
    />
  );
}