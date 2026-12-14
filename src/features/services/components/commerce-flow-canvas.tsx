"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";

interface CommerceFlowCanvasProps {
  progress: MotionValue<number>;
  className?: string;
}

interface PipelineNode {
  x: number;
  y: number;
  w: number;
  h: number;
  code: string;
  title: string;
}

interface ManagedTask {
  angleDeg: number;
  label: string;
}

const PIPELINE_NODES: readonly PipelineNode[] = [
  { x: 0.14, y: 0.25, w: 0.21, h: 0.15, code: "01", title: "CATALOG" },
  { x: 0.395, y: 0.25, w: 0.21, h: 0.15, code: "02", title: "VARIANT" },
  { x: 0.65, y: 0.25, w: 0.21, h: 0.15, code: "03", title: "BAG" },
  { x: 0.23, y: 0.56, w: 0.23, h: 0.16, code: "04", title: "CHECKOUT" },
  { x: 0.54, y: 0.56, w: 0.23, h: 0.16, code: "05", title: "SETTLED" },
];

const MANAGED_OPS_TASKS: readonly ManagedTask[] = [
  { angleDeg: -135, label: "DROPS & MERCH" },
  { angleDeg: -45, label: "CRO & A/B TESTS" },
  { angleDeg: 45, label: "INVENTORY SYNC" },
  { angleDeg: 135, label: "UPTIME & TUNING" },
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

export function CommerceFlowCanvas({
  progress,
  className,
}: CommerceFlowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let size = 0;

    const renderFrame = (rawProgress: number) => {
      if (size <= 0) return;

      const p = prefersReducedMotion ? 0.85 : clamp(rawProgress);
      const scale = Math.max(0.85, size / 560);

      context.clearRect(0, 0, size, size);

      const margin = 0.075 * size;

      // Top Header Telemetry Bar
      const headerAlpha = easeOutCubic(clamp(p / 0.18));
      if (headerAlpha > 0.005) {
        context.save();
        context.globalAlpha = headerAlpha;
        const headerFont = Math.max(8, Math.round(9.5 * scale));
        context.font = `500 ${headerFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillStyle = "rgba(255, 255, 255, 0.55)";
        context.textBaseline = "bottom";
        context.fillText("TPLA // COMMERCE ENGINE", margin, margin - 6 * scale);

        const phaseLabel =
          p < 0.35
            ? "01 / MERCHANDISING"
            : p < 0.68
              ? "02 / CHECKOUT FLOW"
              : "03 / MANAGED OPS LOOP";
        const phaseW = context.measureText(phaseLabel).width;
        context.fillText(phaseLabel, size - margin - phaseW, margin - 6 * scale);

        // Subtle outer border frame
        context.strokeStyle = "rgba(255, 255, 255, 0.14)";
        context.lineWidth = 0.9 * scale;
        context.strokeRect(margin, margin, size - margin * 2, size - margin * 2);
        context.restore();
      }

      // Stage 1 (0.0 -> 0.38): Storefront Pipeline Nodes
      PIPELINE_NODES.forEach((node, idx) => {
        const nodeT = easeOutCubic(clamp((p - idx * 0.055) / 0.22));
        if (nodeT <= 0.005) return;

        const cx = (node.x + node.w / 2) * size;
        const cy = (node.y + node.h / 2) * size;
        const w = node.w * size * lerp(0.92, 1, nodeT);
        const h = node.h * size * lerp(0.92, 1, nodeT);
        const x = cx - w / 2;
        const y = cy - h / 2;

        // Signal pulse activation in Stage 2 (0.32 -> 0.72)
        const signalProg = clamp((p - 0.32) / 0.36);
        const nodeStep = idx / (PIPELINE_NODES.length - 1);
        const isLit =
          signalProg > 0.02 && Math.abs(signalProg - nodeStep) < 0.24;
        const litStrength = isLit
          ? 1 - Math.abs(signalProg - nodeStep) / 0.24
          : 0;

        context.save();
        context.globalAlpha = nodeT;

        context.fillStyle =
          litStrength > 0.1
            ? `rgba(255, 255, 255, ${(0.05 + litStrength * 0.14).toFixed(3)})`
            : "rgba(255, 255, 255, 0.04)";
        context.fillRect(x, y, w, h);

        context.strokeStyle =
          litStrength > 0.2 ? "#ffffff" : "rgba(255, 255, 255, 0.45)";
        context.lineWidth = (litStrength > 0.2 ? 1.5 : 1) * scale;
        context.strokeRect(x, y, w, h);

        const codeFont = Math.max(7.5, Math.round(8.5 * scale));
        context.font = `500 ${codeFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillStyle = "rgba(255, 255, 255, 0.5)";
        context.textBaseline = "top";
        context.fillText(`(${node.code})`, x + 8 * scale, y + 7 * scale);

        const titleFont = Math.max(8.5, Math.round(10 * scale));
        context.font = `600 ${titleFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillStyle = "#ffffff";
        context.textBaseline = "bottom";
        context.fillText(node.title, x + 8 * scale, y + h - 8 * scale);

        context.restore();
      });

      // Stage 2 (0.30 -> 0.70): Continuous Zero-Friction Conversion Conduit
      const conduitProg = easeInOutCubic(clamp((p - 0.3) / 0.38));
      if (conduitProg > 0.005) {
        const waypoints: Array<[number, number]> = [
          [0.245, 0.325],
          [0.5, 0.325],
          [0.755, 0.325],
          [0.755, 0.475],
          [0.345, 0.475],
          [0.345, 0.64],
          [0.655, 0.64],
        ];

        const segLens = [0];
        let totalLen = 0;
        for (let i = 1; i < waypoints.length; i++) {
          totalLen += Math.hypot(
            waypoints[i][0] - waypoints[i - 1][0],
            waypoints[i][1] - waypoints[i - 1][1],
          );
          segLens.push(totalLen);
        }

        const drawLen = totalLen * conduitProg;

        context.save();
        context.strokeStyle = "#ffffff";
        context.lineWidth = 1.6 * scale;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.beginPath();
        context.moveTo(waypoints[0][0] * size, waypoints[0][1] * size);

        let headX = waypoints[0][0] * size;
        let headY = waypoints[0][1] * size;

        for (let i = 1; i < waypoints.length; i++) {
          const prevLen = segLens[i - 1];
          const currLen = segLens[i];
          if (drawLen >= currLen) {
            headX = waypoints[i][0] * size;
            headY = waypoints[i][1] * size;
            context.lineTo(headX, headY);
          } else if (drawLen > prevLen) {
            const frac = (drawLen - prevLen) / (currLen - prevLen);
            headX = lerp(waypoints[i - 1][0], waypoints[i][0], frac) * size;
            headY = lerp(waypoints[i - 1][1], waypoints[i][1], frac) * size;
            context.lineTo(headX, headY);
            break;
          }
        }
        context.stroke();

        // Traveling conversion pulse head
        context.fillStyle = "#ffffff";
        context.beginPath();
        context.arc(headX, headY, 3.6 * scale, 0, Math.PI * 2);
        context.fill();

        context.strokeStyle = "rgba(255, 255, 255, 0.38)";
        context.lineWidth = 1 * scale;
        context.beginPath();
        context.arc(headX, headY, 9 * scale, 0, Math.PI * 2);
        context.stroke();

        context.restore();
      }

      // Stage 3 (0.64 -> 1.0): Optional TPLA Managed Operations Orbital Loop
      const opsAlpha = smoothstep(0.64, 0.82, p);
      const opsSpin = clamp((p - 0.64) / 0.36) * Math.PI * 0.45;

      if (opsAlpha > 0.005) {
        const centerX = 0.5 * size;
        const centerY = 0.49 * size;
        const radiusX = 0.395 * size;
        const radiusY = 0.345 * size;

        context.save();
        context.globalAlpha = opsAlpha;

        // Dashed orbital telemetry ring around storefront core
        context.setLineDash([4 * scale, 5 * scale]);
        context.strokeStyle = "rgba(255, 255, 255, 0.48)";
        context.lineWidth = 1.15 * scale;
        context.beginPath();
        context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
        context.stroke();
        context.setLineDash([]);

        // Orbital operational nodes (TPLA Managed Mode)
        const pillFont = Math.max(7.5, Math.round(8.5 * scale));
        context.font = `600 ${pillFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;

        MANAGED_OPS_TASKS.forEach((task, idx) => {
          const rad = (task.angleDeg * Math.PI) / 180 + opsSpin * (idx % 2 === 0 ? 0.35 : -0.35);
          const nx = centerX + Math.cos(rad) * radiusX;
          const ny = centerY + Math.sin(rad) * radiusY;

          // Anchor dot on orbital track
          context.fillStyle = "#ffffff";
          context.beginPath();
          context.arc(nx, ny, 3 * scale, 0, Math.PI * 2);
          context.fill();

          // Compact badge pill
          const textW = context.measureText(task.label).width;
          const pillW = textW + 14 * scale;
          const pillH = 18 * scale;
          const px = clamp(nx - pillW / 2, margin + 6 * scale, size - margin - pillW - 6 * scale);
          const py = ny + (Math.sin(rad) >= 0 ? 8 * scale : -pillH - 8 * scale);

          context.fillStyle = "#000000";
          context.fillRect(px, py, pillW, pillH);

          context.strokeStyle = "rgba(255, 255, 255, 0.55)";
          context.lineWidth = 0.9 * scale;
          context.strokeRect(px, py, pillW, pillH);

          context.fillStyle = "#ffffff";
          context.textBaseline = "middle";
          context.fillText(task.label, px + 7 * scale, py + pillH / 2);
        });

        // Bottom status indicator
        const statusFont = Math.max(8, Math.round(9 * scale));
        context.font = `500 ${statusFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillStyle = "#ffffff";
        context.textBaseline = "top";
        context.fillText(
          "MODE A: CLIENT HANDOVER  ·  MODE B: TPLA MANAGED OPS",
          margin,
          size - margin + 8 * scale,
        );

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
  }, [progress]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Scroll-animated diagram of e-commerce conversion pipeline and optional TPLA managed storefront operations"
      className={className}
    />
  );
}