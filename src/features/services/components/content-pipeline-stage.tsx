"use client";

import { useEffect, useRef } from "react";

interface ContentPipelineStageProps {
  className?: string;
}

const STREAM_NODES = [
  { label: "BRIEF", xRatio: 0.14 },
  { label: "BRAND KIT", xRatio: 0.38 },
  { label: "SYNTHESIS", xRatio: 0.62 },
  { label: "CAMPAIGN", xRatio: 0.86 },
] as const;

export function ContentPipelineStage({ className }: ContentPipelineStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let rafId: number | null = null;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawStage = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);

      ctx.clearRect(0, 0, width, height);

      const elapsed = prefersReducedMotion ? 1800 : now - startTime;
      const t = elapsed * 0.001;

      const trackY = height * 0.5;
      const startX = width * STREAM_NODES[0].xRatio;
      const endX = width * STREAM_NODES[STREAM_NODES.length - 1].xRatio;

      // Subtle architectural grid lines
      ctx.strokeStyle = "rgba(18, 18, 18, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const gy = (height / 4) * i;
        ctx.beginPath();
        ctx.moveTo(width * 0.06, gy);
        ctx.lineTo(width * 0.94, gy);
        ctx.stroke();
      }

      // Parallel generative ribbon strands connecting the 4 pipeline nodes
      const strandOffsets = [-22, -11, 0, 11, 22];
      strandOffsets.forEach((offset, strandIdx) => {
        ctx.beginPath();
        const steps = 48;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const x = startX + (endX - startX) * u;
          const envelope = Math.sin(u * Math.PI);
          const wave =
            Math.sin(u * Math.PI * 3 - t * 2.1 + strandIdx * 0.65) *
            14 *
            envelope;
          const y = trackY + offset * (0.35 + 0.65 * envelope) + wave;
          if (s === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle =
          strandIdx === 2
            ? "rgba(18, 18, 18, 0.55)"
            : "rgba(18, 18, 18, 0.18)";
        ctx.lineWidth = strandIdx === 2 ? 1.6 : 1;
        ctx.stroke();
      });

      // Traveling signal pulses along the strands
      for (let p = 0; p < 3; p++) {
        const pulseU = (t * 0.28 + p * 0.33) % 1;
        const px = startX + (endX - startX) * pulseU;
        const envelope = Math.sin(pulseU * Math.PI);
        const strandIdx = p + 1;
        const offset = strandOffsets[strandIdx] ?? 0;
        const py =
          trackY +
          offset * (0.35 + 0.65 * envelope) +
          Math.sin(pulseU * Math.PI * 3 - t * 2.1 + strandIdx * 0.65) *
            14 *
            envelope;

        ctx.beginPath();
        ctx.arc(px, py, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(18, 18, 18, 0.14)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = "#121212";
        ctx.fill();
      }

      // Pipeline stage nodes + monospace labels
      STREAM_NODES.forEach((node, idx) => {
        const nx = width * node.xRatio;
        const activeWave = Math.sin(t * 2.4 - idx * 1.1);
        const isHighlighted = activeWave > 0.35;

        // Outer halo
        ctx.beginPath();
        ctx.arc(nx, trackY, isHighlighted ? 14 : 11, 0, Math.PI * 2);
        ctx.fillStyle = "#FAFAFA";
        ctx.fill();
        ctx.strokeStyle = isHighlighted
          ? "rgba(18, 18, 18, 0.88)"
          : "rgba(18, 18, 18, 0.32)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Inner core
        ctx.beginPath();
        ctx.arc(nx, trackY, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = isHighlighted ? "#121212" : "rgba(18, 18, 18, 0.55)";
        ctx.fill();

        // Step index above & label below
        ctx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(18, 18, 18, 0.45)";
        ctx.fillText(`0${idx + 1}`, nx, trackY - 22);

        ctx.fillStyle = isHighlighted
          ? "rgba(18, 18, 18, 0.92)"
          : "rgba(18, 18, 18, 0.62)";
        ctx.fillText(node.label, nx, trackY + 30);
      });
    };

    resize();
    window.addEventListener("resize", resize);

    if (prefersReducedMotion) {
      drawStage(startTime);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    const loop = (now: number) => {
      drawStage(now);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-sm border border-border bg-surface p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-border pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
        <span>Pipeline Telemetry · Live</span>
        <span>Brand-Locked</span>
      </div>

      <div className="my-6 h-52 w-full sm:h-60">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Animated AI content generation pipeline flowing from brief through brand kit and synthesis to multi-channel campaign output"
          className={className ?? "block h-full w-full"}
        />
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-border pt-4 font-mono text-[11px] uppercase tracking-wider">
        <div>
          <span className="block text-ink-muted">Brand Drift</span>
          <span className="mt-1 block text-sm text-ink">0.0%</span>
        </div>
        <div>
          <span className="block text-ink-muted">Turnaround</span>
          <span className="mt-1 block text-sm text-ink">{"< 4 Hrs"}</span>
        </div>
        <div>
          <span className="block text-ink-muted">Formats</span>
          <span className="mt-1 block text-sm text-ink">Multi-Channel</span>
        </div>
      </div>
    </div>
  );
}