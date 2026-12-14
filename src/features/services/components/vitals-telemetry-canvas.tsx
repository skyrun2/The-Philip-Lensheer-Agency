"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MotionValue } from "motion/react";

interface VitalsTelemetryCanvasProps {
  progress: MotionValue<number>;
  variant?: "dark-tile" | "light-mobile";
  className?: string;
}

interface WaterfallTrack {
  readonly label: string;
  readonly legacyStart: number;
  readonly legacyDur: number;
  readonly tplaStart: number;
  readonly tplaDur: number;
}

const WATERFALL_TRACKS: readonly WaterfallTrack[] = [
  { label: "HTML / EDGE", legacyStart: 0.04, legacyDur: 0.28, tplaStart: 0.02, tplaDur: 0.09 },
  { label: "CRITICAL CSS", legacyStart: 0.26, legacyDur: 0.24, tplaStart: 0.06, tplaDur: 0.08 },
  { label: "JS BUNDLE", legacyStart: 0.34, legacyDur: 0.42, tplaStart: 0.08, tplaDur: 0.12 },
  { label: "SCHEMA / LD", legacyStart: 0.62, legacyDur: 0.22, tplaStart: 0.05, tplaDur: 0.07 },
  { label: "HERO LCP", legacyStart: 0.56, legacyDur: 0.38, tplaStart: 0.11, tplaDur: 0.14 },
];

const SCHEMA_BADGES = ["JSON-LD", "SITEMAP", "CANONICAL", "EDGE CACHE"] as const;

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

export function VitalsTelemetryCanvas({
  progress,
  variant = "dark-tile",
  className,
}: VitalsTelemetryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const manualScrubRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const [isUserControlled, setIsUserControlled] = useState(false);

  const isDarkTile = variant === "dark-tile";

  const drawScene = useCallback(
    (rawMix: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const context = canvas.getContext("2d");
      if (!context) return;

      const rect = canvas.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      if (size <= 0) return;

      const mix = clamp(rawMix);
      const scale = Math.max(0.85, size / 560);

      const fgPrimary = isDarkTile ? "#ffffff" : "#000000";
      const fgMuted = isDarkTile
        ? "rgba(255, 255, 255, 0.52)"
        : "rgba(0, 0, 0, 0.52)";
      const fgSubtle = isDarkTile
        ? "rgba(255, 255, 255, 0.14)"
        : "rgba(0, 0, 0, 0.14)";
      const legacyBarFill = isDarkTile
        ? "rgba(255, 255, 255, 0.22)"
        : "rgba(0, 0, 0, 0.2)";
      const tplaBarFill = isDarkTile ? "#ffffff" : "#000000";

      context.clearRect(0, 0, size, size);

      const margin = 0.075 * size;
      const innerW = size - margin * 2;
      const innerH = size - margin * 2;

      // Outer Frame & Top Header
      context.save();
      context.strokeStyle = fgSubtle;
      context.lineWidth = 0.9 * scale;
      context.strokeRect(margin, margin, innerW, innerH);

      const headerFont = Math.max(8, Math.round(9.5 * scale));
      context.font = `500 ${headerFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      context.fillStyle = fgMuted;
      context.textBaseline = "bottom";
      context.fillText("TPLA // VITALS & SEARCH TELEMETRY", margin, margin - 6 * scale);

      const stateText =
        mix < 0.25
          ? "BASELINE · UNOPTIMIZED"
          : mix > 0.78
            ? "ENGINEERED · 100 / 100"
            : `OPTIMIZING · ${Math.round(mix * 100)}%`;
      const stateW = context.measureText(stateText).width;
      context.fillStyle = mix > 0.78 ? fgPrimary : fgMuted;
      context.fillText(stateText, size - margin - stateW, margin - 6 * scale);
      context.restore();

      // Section A (Top): Core Web Vitals KPI Strip (LCP, INP, CLS)
      const kpiTop = margin + 16 * scale;
      const kpiH = 66 * scale;
      const kpiGap = 10 * scale;
      const kpiW = (innerW - 24 * scale - kpiGap * 2) / 3;
      const kpiStartX = margin + 12 * scale;

      const lcpVal = lerp(3.9, 0.6, mix).toFixed(1);
      const inpVal = Math.round(lerp(310, 28, mix));
      const clsVal = lerp(0.28, 0.0, mix).toFixed(2);

      const kpis = [
        { code: "LCP", value: `${lcpVal}s`, target: "TARGET < 1.2s" },
        { code: "INP", value: `${inpVal}ms`, target: "TARGET < 100ms" },
        { code: "CLS", value: clsVal, target: "ZERO SHIFT" },
      ] as const;

      kpis.forEach((item, idx) => {
        const kx = kpiStartX + idx * (kpiW + kpiGap);
        context.save();
        context.fillStyle = isDarkTile
          ? `rgba(255, 255, 255, ${(0.03 + mix * 0.05).toFixed(3)})`
          : `rgba(0, 0, 0, ${(0.03 + mix * 0.04).toFixed(3)})`;
        context.fillRect(kx, kpiTop, kpiW, kpiH);

        context.strokeStyle = mix > 0.65 ? fgPrimary : fgSubtle;
        context.lineWidth = (mix > 0.65 ? 1.2 : 0.9) * scale;
        context.strokeRect(kx, kpiTop, kpiW, kpiH);

        const codeFont = Math.max(7.5, Math.round(8.5 * scale));
        context.font = `600 ${codeFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillStyle = fgMuted;
        context.textBaseline = "top";
        context.fillText(item.code, kx + 9 * scale, kpiTop + 8 * scale);

        const valFont = Math.max(13, Math.round(18 * scale));
        context.font = `600 ${valFont}px ui-sans-serif, system-ui, sans-serif`;
        context.fillStyle = fgPrimary;
        context.textBaseline = "middle";
        context.fillText(item.value, kx + 9 * scale, kpiTop + kpiH * 0.56);

        const subFont = Math.max(6.5, Math.round(7.5 * scale));
        context.font = `500 ${subFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillStyle = fgMuted;
        context.textBaseline = "bottom";
        context.fillText(item.target, kx + 9 * scale, kpiTop + kpiH - 6 * scale);
        context.restore();
      });

      // Section B (Middle): Request Waterfall Compression
      const wfTop = kpiTop + kpiH + 20 * scale;
      const wfLeft = margin + 12 * scale;
      const wfRight = size - margin - 12 * scale;
      const wfSpan = wfRight - wfLeft;
      const labelColW = 84 * scale;
      const trackSpan = wfSpan - labelColW;
      const rowH = 22 * scale;

      context.save();
      const secFont = Math.max(7.5, Math.round(8.5 * scale));
      context.font = `600 ${secFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      context.fillStyle = fgMuted;
      context.textBaseline = "top";
      context.fillText("CRITICAL REQUEST WATERFALL", wfLeft, wfTop);

      // Sub-second threshold vertical marker at 28% of trackSpan
      const thresholdX = wfLeft + labelColW + trackSpan * 0.28;
      context.setLineDash([3 * scale, 3 * scale]);
      context.strokeStyle = fgMuted;
      context.lineWidth = 0.9 * scale;
      context.beginPath();
      context.moveTo(thresholdX, wfTop + 14 * scale);
      context.lineTo(thresholdX, wfTop + 16 * scale + WATERFALL_TRACKS.length * rowH);
      context.stroke();
      context.setLineDash([]);

      WATERFALL_TRACKS.forEach((track, idx) => {
        const ry = wfTop + 18 * scale + idx * rowH;
        const startNorm = lerp(track.legacyStart, track.tplaStart, mix);
        const durNorm = lerp(track.legacyDur, track.tplaDur, mix);

        context.font = `500 ${secFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillStyle = fgMuted;
        context.textBaseline = "middle";
        context.fillText(track.label, wfLeft, ry + 6 * scale);

        // Track background lane
        context.fillStyle = fgSubtle;
        context.fillRect(wfLeft + labelColW, ry, trackSpan, 11 * scale);

        // Active waterfall bar
        const bx = wfLeft + labelColW + startNorm * trackSpan;
        const bw = Math.max(6 * scale, durNorm * trackSpan);
        context.fillStyle = mix > 0.55 ? tplaBarFill : legacyBarFill;
        context.fillRect(bx, ry, bw, 11 * scale);
      });
      context.restore();

      // Section C (Bottom): Technical SEO Schema & Organic Search Rank Curve
      const chartTop = wfTop + 26 * scale + WATERFALL_TRACKS.length * rowH;
      const chartBottom = size - margin - 34 * scale;
      const chartH = Math.max(48 * scale, chartBottom - chartTop);

      context.save();
      context.font = `600 ${secFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      context.fillStyle = fgMuted;
      context.textBaseline = "top";
      context.fillText("ORGANIC VISIBILITY & INDEXING", wfLeft, chartTop);

      const rankNum = Math.max(1, Math.round(lerp(24, 1, smoothstep(0.15, 0.95, mix))));
      const rankLabel = `SERP POSITION #0${rankNum < 10 ? rankNum : ""}`.replace(
        "#01",
        "#01",
      );
      const formattedRank = rankNum < 10 ? `AVG RANK #0${rankNum}` : `AVG RANK #${rankNum}`;
      const rankW = context.measureText(formattedRank).width;
      context.fillStyle = fgPrimary;
      context.fillText(formattedRank, wfRight - rankW, chartTop);

      // Search trajectory curve
      const curveTop = chartTop + 18 * scale;
      const curveBottom = chartBottom;
      const curveH = curveBottom - curveTop;
      const points = 28;

      context.strokeStyle = fgPrimary;
      context.lineWidth = 1.75 * scale;
      context.beginPath();
      for (let i = 0; i <= points; i++) {
        const u = i / points;
        const legacyY = 0.78 - Math.sin(u * Math.PI * 1.6) * 0.08 + u * 0.06;
        const optimizedY = 0.82 - Math.pow(u, 1.45) * 0.74;
        const yNorm = lerp(legacyY, optimizedY, mix);
        const px = wfLeft + u * wfSpan;
        const py = curveTop + yNorm * curveH;
        if (i === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.stroke();

      // Technical SEO Schema Badges along bottom
      const badgeTop = chartBottom + 10 * scale;
      let cursorX = wfLeft;
      const badgeFont = Math.max(7, Math.round(8 * scale));
      context.font = `600 ${badgeFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;

      SCHEMA_BADGES.forEach((badge, idx) => {
        const active = mix >= (idx + 1) * 0.2;
        const tw = context.measureText(badge).width;
        const bw = tw + 12 * scale;
        const bh = 16 * scale;
        if (cursorX + bw > wfRight) return;

        context.fillStyle = active
          ? isDarkTile
            ? "rgba(255, 255, 255, 0.14)"
            : "rgba(0, 0, 0, 0.1)"
          : "transparent";
        context.fillRect(cursorX, badgeTop, bw, bh);

        context.strokeStyle = active ? fgPrimary : fgSubtle;
        context.lineWidth = 0.85 * scale;
        context.strokeRect(cursorX, badgeTop, bw, bh);

        context.fillStyle = active ? fgPrimary : fgMuted;
        context.textBaseline = "middle";
        context.fillText(badge, cursorX + 6 * scale, badgeTop + bh / 2);

        cursorX += bw + 6 * scale;
      });

      // Bottom interactive hint
      const hintFont = Math.max(7.5, Math.round(8.5 * scale));
      context.font = `500 ${hintFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      context.fillStyle = fgMuted;
      context.textBaseline = "top";
      context.fillText(
        isDarkTile
          ? "SCROLL OR DRAG ACROSS TILE TO SCRUB BEFORE / AFTER"
          : "SCROLL TO SCRUB CORE WEB VITALS & SEARCH LIFT",
        margin,
        size - margin + 8 * scale,
      );

      context.restore();
    },
    [isDarkTile],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const getEffectiveMix = () => {
      if (manualScrubRef.current !== null) return manualScrubRef.current;
      if (prefersReducedMotion) return 0.92;
      return progress.get();
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      if (size <= 0) return;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawScene(getEffectiveMix());
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);

    let rafPending = false;
    const unsubscribe = progress.on("change", () => {
      if (manualScrubRef.current !== null || rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(() => {
        rafPending = false;
        drawScene(getEffectiveMix());
      });
    });

    return () => {
      resizeObserver.disconnect();
      unsubscribe();
    };
  }, [drawScene, progress]);

  const updateManualFromPointer = useCallback(
    (clientX: number, target: HTMLCanvasElement) => {
      const rect = target.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = clamp((clientX - rect.left) / rect.width);
      manualScrubRef.current = ratio;
      setIsUserControlled(true);
      drawScene(ratio);
    },
    [drawScene],
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDarkTile) return;
      isDraggingRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      updateManualFromPointer(event.clientX, event.currentTarget);
    },
    [isDarkTile, updateManualFromPointer],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDarkTile || !isDraggingRef.current) return;
      updateManualFromPointer(event.clientX, event.currentTarget);
    },
    [isDarkTile, updateManualFromPointer],
  );

  const handlePointerUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  const handleResetScrollSync = useCallback(() => {
    manualScrubRef.current = null;
    setIsUserControlled(false);
    drawScene(progress.get());
  }, [drawScene, progress]);

  return (
    <div className="relative h-full w-full">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="Interactive Core Web Vitals and technical SEO telemetry visualization"
        className={`${className ?? ""} ${isDarkTile ? "cursor-ew-resize touch-none" : ""}`}
      />
      {isDarkTile && isUserControlled && (
        <button
          type="button"
          onClick={handleResetScrollSync}
          className="absolute top-3 right-3 z-10 cursor-pointer rounded-full border border-canvas/30 bg-ink/90 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-canvas transition-colors hover:bg-canvas hover:text-ink"
        >
          Sync Scroll ↻
        </button>
      )}
    </div>
  );
}