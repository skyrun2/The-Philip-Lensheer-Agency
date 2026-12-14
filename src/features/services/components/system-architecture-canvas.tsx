"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";

export type SystemTopologyMode = "rag" | "router" | "agentic";

interface SystemArchitectureCanvasProps {
  progress: MotionValue<number>;
  variant?: "dark-tile" | "light-mobile";
  className?: string;
}

const TOPOLOGY_MODES: readonly {
  readonly id: SystemTopologyMode;
  readonly index: string;
  readonly label: string;
  readonly status: string;
  readonly latency: string;
  readonly accuracy: string;
  readonly throughput: string;
}[] = [
  {
    id: "rag",
    index: "01",
    label: "RAG SEARCH",
    status: "INDEXED · TOP-K GROUNDED",
    latency: "145ms",
    accuracy: "99.4%",
    throughput: "VECTOR + BM25",
  },
  {
    id: "router",
    index: "02",
    label: "MODEL ROUTER",
    status: "DYNAMIC · COST-OPTIMIZED",
    latency: "92ms",
    accuracy: "-64% COST",
    throughput: "MULTI-TIER",
  },
  {
    id: "agentic",
    index: "03",
    label: "AGENT LOOP",
    status: "SCHEMA-LOCKED · VERIFIED",
    latency: "310ms",
    accuracy: "100% JSON",
    throughput: "4-STEP GUARD",
  },
];

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function SystemArchitectureCanvas({
  progress,
  variant = "dark-tile",
  className,
}: SystemArchitectureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeMode, setActiveMode] = useState<SystemTopologyMode>("rag");
  const [isManualOverride, setIsManualOverride] = useState(false);

  const isDarkTile = variant === "dark-tile";

  useMotionValueEvent(progress, "change", (latest) => {
    if (isManualOverride) return;
    if (latest < 0.36) {
      setActiveMode("rag");
    } else if (latest < 0.7) {
      setActiveMode("router");
    } else {
      setActiveMode("agentic");
    }
  });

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

    const fgPrimary = isDarkTile ? "#ffffff" : "#121212";
    const fgSecondary = isDarkTile
      ? "rgba(255, 255, 255, 0.72)"
      : "rgba(18, 18, 18, 0.72)";
    const fgMuted = isDarkTile
      ? "rgba(255, 255, 255, 0.46)"
      : "rgba(18, 18, 18, 0.46)";
    const fgSubtle = isDarkTile
      ? "rgba(255, 255, 255, 0.14)"
      : "rgba(18, 18, 18, 0.14)";
    const nodeFill = isDarkTile ? "#161616" : "#f4f4f4";
    const activeFill = isDarkTile
      ? "rgba(255, 255, 255, 0.12)"
      : "rgba(18, 18, 18, 0.08)";

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawNodeBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      title: string,
      subtitle: string,
      isHighlighted: boolean,
      scale: number,
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 8 * scale);
      ctx.fillStyle = isHighlighted ? activeFill : nodeFill;
      ctx.fill();
      ctx.lineWidth = (isHighlighted ? 1.5 : 1) * scale;
      ctx.strokeStyle = isHighlighted ? fgPrimary : fgSubtle;
      ctx.stroke();

      const titleFont = Math.max(8, Math.round(9.5 * scale));
      const subFont = Math.max(7, Math.round(8 * scale));

      ctx.font = `600 ${titleFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isHighlighted ? fgPrimary : fgSecondary;
      ctx.fillText(title, x, y - 6 * scale);

      ctx.font = `400 ${subFont}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillStyle = fgMuted;
      ctx.fillText(subtitle, x, y + 7 * scale);
      ctx.restore();
    };

    const drawPulseDot = (x: number, y: number, scale: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 6 * scale, 0, Math.PI * 2);
      ctx.fillStyle = isDarkTile
        ? "rgba(255, 255, 255, 0.18)"
        : "rgba(18, 18, 18, 0.14)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, 2.6 * scale, 0, Math.PI * 2);
      ctx.fillStyle = fgPrimary;
      ctx.fill();
      ctx.restore();
    };

    const drawScene = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const scale = Math.max(0.72, Math.min(width, height) / 420);

      ctx.clearRect(0, 0, width, height);

      const elapsed = prefersReducedMotion ? 1600 : now - startTime;
      const t = elapsed * 0.001;

      // Subtle architectural blueprint grid
      ctx.strokeStyle = fgSubtle;
      ctx.lineWidth = 0.75;
      const cols = 6;
      const rows = 5;
      for (let c = 1; c < cols; c++) {
        const gx = (width / cols) * c;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const gy = (height / rows) * r;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const cx = width * 0.5;
      const cy = height * 0.5;

      if (activeMode === "rag") {
        // MODE 01: RAG & SEMANTIC SEARCH TOPOLOGY
        const queryPos = { x: width * 0.17, y: cy };
        const embedPos = { x: width * 0.42, y: cy };
        const shards = [
          { x: width * 0.68, y: height * 0.25, label: "SHARD 01", sub: "0.94 SIM", top: true },
          { x: width * 0.68, y: height * 0.5, label: "SHARD 02", sub: "0.91 SIM", top: true },
          { x: width * 0.68, y: height * 0.75, label: "SHARD 03", sub: "0.42 SIM", top: false },
        ];
        const synthPos = { x: width * 0.87, y: cy };

        const cycle = (t * 0.42) % 1;

        // Query -> Embed line
        ctx.strokeStyle = cycle < 0.35 ? fgPrimary : fgSubtle;
        ctx.lineWidth = 1.3 * scale;
        ctx.beginPath();
        ctx.moveTo(queryPos.x, queryPos.y);
        ctx.lineTo(embedPos.x, embedPos.y);
        ctx.stroke();

        // Embed -> Vector Shards
        shards.forEach((s) => {
          ctx.strokeStyle = s.top && cycle >= 0.3 && cycle < 0.7 ? fgPrimary : fgSubtle;
          ctx.lineWidth = (s.top ? 1.3 : 0.9) * scale;
          ctx.beginPath();
          ctx.moveTo(embedPos.x, embedPos.y);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          if (s.top) {
            ctx.strokeStyle = cycle >= 0.65 ? fgPrimary : fgSubtle;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(synthPos.x, synthPos.y);
            ctx.stroke();
          }
        });

        // Moving retrieval packets
        if (cycle < 0.33) {
          const u = cycle / 0.33;
          drawPulseDot(
            queryPos.x + (embedPos.x - queryPos.x) * u,
            queryPos.y,
            scale,
          );
        } else if (cycle < 0.67) {
          const u = (cycle - 0.33) / 0.34;
          shards.forEach((s) => {
            if (!s.top) return;
            drawPulseDot(
              embedPos.x + (s.x - embedPos.x) * u,
              embedPos.y + (s.y - embedPos.y) * u,
              scale,
            );
          });
        } else {
          const u = (cycle - 0.67) / 0.33;
          shards.forEach((s) => {
            if (!s.top) return;
            drawPulseDot(
              s.x + (synthPos.x - s.x) * u,
              s.y + (synthPos.y - s.y) * u,
              scale,
            );
          });
        }

        drawNodeBox(
          queryPos.x,
          queryPos.y,
          76 * scale,
          44 * scale,
          "APP QUERY",
          "USER INPUT",
          cycle < 0.33,
          scale,
        );
        drawNodeBox(
          embedPos.x,
          embedPos.y,
          82 * scale,
          46 * scale,
          "EMBEDDER",
          "1536-DIM",
          cycle >= 0.25 && cycle < 0.65,
          scale,
        );
        shards.forEach((s) => {
          drawNodeBox(
            s.x,
            s.y,
            78 * scale,
            40 * scale,
            s.label,
            s.sub,
            s.top && cycle >= 0.5 && cycle < 0.85,
            scale,
          );
        });
        drawNodeBox(
          synthPos.x,
          synthPos.y,
          68 * scale,
          50 * scale,
          "CITED",
          "STREAM",
          cycle >= 0.78,
          scale,
        );
      } else if (activeMode === "router") {
        // MODE 02: MULTI-MODEL ORCHESTRATION ROUTER
        const ingressPos = { x: width * 0.17, y: cy };
        const routerPos = { x: width * 0.43, y: cy };
        const lanes = [
          { x: width * 0.77, y: height * 0.24, label: "EDGE / FAST", sub: "45ms · $0.1" },
          { x: width * 0.77, y: height * 0.5, label: "REASONING", sub: "DEEP LOGIC" },
          { x: width * 0.77, y: height * 0.76, label: "TOOL / JSON", sub: "STRUCTURED" },
        ];

        const activeLaneIdx = Math.floor((t * 0.55) % lanes.length);
        const laneCycle = (t * 0.55) % 1;

        // Ingress -> Router
        ctx.strokeStyle = laneCycle < 0.45 ? fgPrimary : fgSubtle;
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(ingressPos.x, ingressPos.y);
        ctx.lineTo(routerPos.x, routerPos.y);
        ctx.stroke();

        // Router -> Model Lanes
        lanes.forEach((lane, idx) => {
          const isSelected = idx === activeLaneIdx;
          ctx.strokeStyle = isSelected && laneCycle >= 0.45 ? fgPrimary : fgSubtle;
          ctx.lineWidth = (isSelected ? 1.6 : 1) * scale;
          ctx.beginPath();
          ctx.moveTo(routerPos.x, routerPos.y);
          ctx.bezierCurveTo(
            routerPos.x + (lane.x - routerPos.x) * 0.5,
            routerPos.y,
            routerPos.x + (lane.x - routerPos.x) * 0.5,
            lane.y,
            lane.x,
            lane.y,
          );
          ctx.stroke();
        });

        // Packet animation
        if (laneCycle < 0.45) {
          const u = laneCycle / 0.45;
          drawPulseDot(
            ingressPos.x + (routerPos.x - ingressPos.x) * u,
            ingressPos.y,
            scale,
          );
        } else {
          const target = lanes[activeLaneIdx] ?? lanes[0];
          const u = clamp((laneCycle - 0.45) / 0.55);
          const px = routerPos.x + (target.x - routerPos.x) * u;
          const easeU = u * u * (3 - 2 * u);
          const py = routerPos.y + (target.y - routerPos.y) * easeU;
          drawPulseDot(px, py, scale);
        }

        drawNodeBox(
          ingressPos.x,
          ingressPos.y,
          78 * scale,
          46 * scale,
          "API EVENT",
          "CLASSIFY",
          laneCycle < 0.45,
          scale,
        );
        drawNodeBox(
          routerPos.x,
          routerPos.y,
          86 * scale,
          54 * scale,
          "TPLA ROUTER",
          "INTENT GATE",
          laneCycle >= 0.35 && laneCycle < 0.65,
          scale,
        );
        lanes.forEach((lane, idx) => {
          drawNodeBox(
            lane.x,
            lane.y,
            102 * scale,
            42 * scale,
            lane.label,
            lane.sub,
            idx === activeLaneIdx && laneCycle >= 0.6,
            scale,
          );
        });
      } else {
        // MODE 03: CLOSED-LOOP AGENTIC EXECUTION
        const steps = [
          { x: width * 0.28, y: height * 0.31, label: "01 · PLAN", sub: "DECOMPOSE" },
          { x: width * 0.72, y: height * 0.31, label: "02 · EXECUTE", sub: "API / DB CALL" },
          { x: width * 0.72, y: height * 0.69, label: "03 · VERIFY", sub: "ZOD SCHEMA" },
          { x: width * 0.28, y: height * 0.69, label: "04 · COMMIT", sub: "APP STATE" },
        ];

        const loopProgress = (t * 0.35) % 1;
        const activeStep = Math.floor(loopProgress * 4);
        const segU = (loopProgress * 4) % 1;

        // Closed rectangular loop connectors
        for (let i = 0; i < steps.length; i++) {
          const from = steps[i]!;
          const to = steps[(i + 1) % steps.length]!;
          ctx.strokeStyle = i === activeStep ? fgPrimary : fgSubtle;
          ctx.lineWidth = (i === activeStep ? 1.5 : 1) * scale;
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }

        // Center Guardrail Badge
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 34 * scale, 0, Math.PI * 2);
        ctx.fillStyle = nodeFill;
        ctx.fill();
        ctx.strokeStyle = fgSubtle;
        ctx.lineWidth = 1 * scale;
        ctx.stroke();

        ctx.font = `600 ${Math.max(7, Math.round(8.5 * scale))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = fgPrimary;
        ctx.fillText("GUARD", cx, cy - 5 * scale);
        ctx.fillStyle = fgMuted;
        ctx.fillText("ACTIVE", cx, cy + 6 * scale);
        ctx.restore();

        // Moving execution token
        const from = steps[activeStep] ?? steps[0]!;
        const to = steps[(activeStep + 1) % steps.length] ?? steps[1]!;
        drawPulseDot(
          from.x + (to.x - from.x) * segU,
          from.y + (to.y - from.y) * segU,
          scale,
        );

        steps.forEach((step, idx) => {
          drawNodeBox(
            step.x,
            step.y,
            106 * scale,
            44 * scale,
            step.label,
            step.sub,
            idx === activeStep,
            scale,
          );
        });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    if (prefersReducedMotion) {
      drawScene(startTime);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    const loop = (now: number) => {
      drawScene(now);
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [activeMode, isDarkTile]);

  const currentMeta =
    TOPOLOGY_MODES.find((m) => m.id === activeMode) ?? TOPOLOGY_MODES[0]!;

  const handleSelectMode = (mode: SystemTopologyMode) => {
    setActiveMode(mode);
    setIsManualOverride(true);
  };

  return (
    <div
      className={
        className ??
        "flex h-full w-full flex-col justify-between font-mono select-none"
      }
    >
      {/* Top Telemetry Bar */}
      <div
        className={`flex items-center justify-between border-b pb-3 text-[10px] uppercase tracking-[0.18em] ${
          isDarkTile
            ? "border-canvas/15 text-canvas/55"
            : "border-ink/15 text-ink/55"
        }`}
      >
        <span>TPLA // APP AI TOPOLOGY</span>
        <span className={isDarkTile ? "text-canvas" : "text-ink"}>
          {currentMeta.status}
        </span>
      </div>

      {/* Central Live System Diagram Canvas */}
      <div className="relative my-3 flex-1 min-h-[220px] w-full">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Interactive system architecture diagram showing ${currentMeta.label}`}
          className="block h-full w-full"
        />
      </div>

      {/* Bottom Interactive Mode Switcher & KPI Strip */}
      <div
        className={`border-t pt-3 ${
          isDarkTile ? "border-canvas/15" : "border-ink/15"
        }`}
      >
        {/* Mode Selector Pills */}
        <div
          role="tablist"
          aria-label="AI System Architecture Patterns"
          className="grid grid-cols-3 gap-1.5"
        >
          {TOPOLOGY_MODES.map((mode) => {
            const isSelected = mode.id === activeMode;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectMode(mode.id)}
                className={`cursor-pointer rounded-md border px-2 py-2 text-left text-[10px] uppercase tracking-wider transition-colors ${
                  isSelected
                    ? isDarkTile
                      ? "border-canvas bg-canvas text-ink font-medium"
                      : "border-ink bg-ink text-canvas font-medium"
                    : isDarkTile
                      ? "border-canvas/15 bg-canvas/5 text-canvas/70 hover:border-canvas/40 hover:text-canvas"
                      : "border-ink/15 bg-ink/5 text-ink/70 hover:border-ink/40 hover:text-ink"
                }`}
              >
                <span className="block opacity-60">({mode.index})</span>
                <span className="mt-0.5 block truncate">{mode.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live Telemetry Metrics */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] uppercase tracking-wider">
          <div>
            <span
              className={
                isDarkTile ? "block text-canvas/45" : "block text-ink/45"
              }
            >
              P95 Latency
            </span>
            <span
              className={`mt-0.5 block text-xs ${
                isDarkTile ? "text-canvas" : "text-ink"
              }`}
            >
              {currentMeta.latency}
            </span>
          </div>
          <div>
            <span
              className={
                isDarkTile ? "block text-canvas/45" : "block text-ink/45"
              }
            >
              Guarantee
            </span>
            <span
              className={`mt-0.5 block text-xs ${
                isDarkTile ? "text-canvas" : "text-ink"
              }`}
            >
              {currentMeta.accuracy}
            </span>
          </div>
          <div>
            <span
              className={
                isDarkTile ? "block text-canvas/45" : "block text-ink/45"
              }
            >
              Pipeline
            </span>
            <span
              className={`mt-0.5 block text-xs ${
                isDarkTile ? "text-canvas" : "text-ink"
              }`}
            >
              {currentMeta.throughput}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}