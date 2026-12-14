"use client";

import { useCallback, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

interface ArchitectureLayerCard {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly metric: string;
  readonly detail: string;
  readonly badge: string;
}

const ARCHITECTURE_LAYERS: readonly ArchitectureLayerCard[] = [
  {
    id: "rag-retrieval",
    index: "01",
    title: "Hybrid RAG & Knowledge Graph",
    metric: "145 MS",
    detail:
      "Vector + BM25 retrieval over private company data with source-cited streaming responses.",
    badge: "PGVECTOR · RERANK · CITED",
  },
  {
    id: "model-router",
    index: "02",
    title: "Dynamic Multi-Model Router",
    metric: "-64% COST",
    detail:
      "Routes simple intents to fast distilled models and complex reasoning to frontier endpoints.",
    badge: "EDGE · REASONING · CACHE",
  },
  {
    id: "schema-guard",
    index: "03",
    title: "Schema-Locked Agent Loop",
    metric: "100% JSON",
    detail:
      "Deterministic tool execution with strict output validation, retries, and audit telemetry.",
    badge: "ZOD · TOOLS · OBSERVABLE",
  },
];

export function SystemsTactileStage() {
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
  const [pulseCount, setPulseCount] = useState(0);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);

  const springRotateY = useSpring(
    useTransform(tiltX, [-1, 1], [-7, 7]),
    { stiffness: 220, damping: 24, mass: 0.7 },
  );
  const springRotateX = useSpring(
    useTransform(tiltY, [-1, 1], [7, -7]),
    { stiffness: 220, damping: 24, mass: 0.7 },
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      tiltX.set(Math.max(-1, Math.min(1, normX)));
      tiltY.set(Math.max(-1, Math.min(1, normY)));
    },
    [tiltX, tiltY],
  );

  const handlePointerLeave = useCallback(() => {
    tiltX.set(0);
    tiltY.set(0);
  }, [tiltX, tiltY]);

  const handleCycleLayer = useCallback(() => {
    setActiveLayerIndex((prev) => (prev + 1) % ARCHITECTURE_LAYERS.length);
    setPulseCount((prev) => prev + 1);
  }, []);

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex w-full max-w-[440px] flex-col items-center justify-center py-4 select-none"
    >
      {/* Subtle Concentric Radar Rings Behind Architecture Chassis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="h-[340px] w-[340px] rounded-full border border-canvas/10 sm:h-[400px] sm:w-[400px]" />
        <div className="absolute h-[250px] w-[250px] rounded-full border border-dashed border-canvas/15 sm:h-[290px] sm:w-[290px]" />
      </div>

      {/* Interactive Monochrome System Console Frame */}
      <motion.div
        style={{
          rotateX: springRotateX,
          rotateY: springRotateY,
          transformPerspective: 950,
        }}
        className="relative z-10 w-[300px] rounded-[2.2rem] border border-ink/20 bg-[#171717] p-3 shadow-[0_28px_70px_rgba(0,0,0,0.24)] will-change-transform sm:w-[336px]"
      >
        {/* Inner Dark Telemetry Screen Bezel */}
        <div className="relative overflow-hidden rounded-[1.7rem] border border-canvas/15 bg-[#0a0a0a] px-4 pt-3.5 pb-5 text-canvas">
          {/* Status Header Pill */}
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-widest text-canvas/55">
              SYS // 03
            </span>
            <div className="flex h-5 items-center gap-2 rounded-full border border-canvas/15 bg-[#161616] px-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-canvas" />
              <span className="font-mono text-[8px] uppercase tracking-widest text-canvas/70">
                TPLA AI CORE
              </span>
            </div>
            <span className="font-mono text-[10px] tracking-widest text-canvas/55">
              LIVE
            </span>
          </div>

          {/* Subsystem Header Strip */}
          <div className="mt-5 flex items-center justify-between border-b border-canvas/12 pb-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-canvas/50">
                App Intelligence · Active
              </p>
              <p className="mt-0.5 font-sans text-sm font-medium tracking-tight text-canvas">
                Production AI Stack
              </p>
            </div>
            <button
              type="button"
              onClick={handleCycleLayer}
              aria-label="Cycle AI system architecture layer"
              className="cursor-pointer rounded-full border border-canvas/25 bg-canvas/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-canvas transition-colors hover:bg-canvas hover:text-ink"
            >
              Tap Layer ↻
            </button>
          </div>

          {/* Stacked Spring-Animated Architecture Layer Cards */}
          <div className="relative mt-4 h-[238px]">
            {ARCHITECTURE_LAYERS.map((layer, idx) => {
              const relPos =
                (idx - activeLayerIndex + ARCHITECTURE_LAYERS.length) %
                ARCHITECTURE_LAYERS.length;
              const isFront = relPos === 0;
              const yOffset = relPos * 16;
              const cardScale = 1 - relPos * 0.045;
              const cardOpacity = relPos === 0 ? 1 : relPos === 1 ? 0.62 : 0.32;

              return (
                <motion.div
                  key={layer.id}
                  onClick={handleCycleLayer}
                  animate={{
                    y: yOffset,
                    scale: cardScale,
                    opacity: cardOpacity,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 290,
                    damping: 26,
                    mass: 0.75,
                  }}
                  style={{ zIndex: ARCHITECTURE_LAYERS.length - relPos }}
                  className="absolute inset-x-0 top-0 cursor-pointer rounded-2xl border border-canvas/20 bg-[#141414] p-4 shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-widest text-canvas/55">
                      ({layer.index})
                    </span>
                    <span className="rounded-full border border-canvas/20 bg-canvas/8 px-2.5 py-0.5 font-mono text-[10px] font-medium text-canvas">
                      {layer.metric}
                    </span>
                  </div>

                  <h4 className="mt-3 font-sans text-base font-medium leading-snug tracking-tight text-canvas">
                    {layer.title}
                  </h4>

                  <p className="mt-2 text-xs leading-relaxed text-canvas/70">
                    {layer.detail}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-canvas/12 pt-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-canvas/55">
                      {layer.badge}
                    </span>
                    {isFront && (
                      <span className="font-mono text-[9px] uppercase tracking-widest text-canvas">
                        Next →
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom Tactile Layer Switcher */}
          <div className="mt-3 flex flex-col items-center">
            <button
              type="button"
              onClick={handleCycleLayer}
              className="group relative flex w-full cursor-pointer items-center justify-between rounded-xl border border-canvas/15 bg-canvas/5 px-3.5 py-2.5 text-left transition-colors hover:border-canvas/40 hover:bg-canvas/10"
            >
              <div>
                <span className="block font-mono text-[9px] uppercase tracking-widest text-canvas/50">
                  Interactive Stack
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-canvas">
                  Cycle AI Subsystem ({activeLayerIndex + 1}/
                  {ARCHITECTURE_LAYERS.length})
                </span>
              </div>

              <motion.span
                key={pulseCount}
                initial={{ scale: 0.75, opacity: 0.9 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-canvas/30 bg-canvas text-xs font-medium text-ink"
              >
                ↑
              </motion.span>
            </button>

            <div
              aria-hidden="true"
              className="mt-4 h-1 w-28 rounded-full bg-canvas/35"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}