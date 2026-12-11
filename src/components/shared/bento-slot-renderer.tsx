"use client";

import { useEffect, useState } from "react";
import type {
  BentoLivePresetKey,
  BentoMediaAsset,
  BentoSlot,
} from "@/features/services";
import { cn } from "@/utils/cn";

const AI_RETRIEVAL_STEPS = [
  {
    status: "Fetching...",
    source: "Report: Q4 Enterprise Telemetry",
    answer:
      "Synthesizing verified citations across 14,200 internal documents.",
  },
  {
    status: "Verifying...",
    source: "Index: Policy & Governance v3",
    answer:
      "Deterministic guardrails confirmed 99.4% source attribution accuracy.",
  },
  {
    status: "Grounded",
    source: "Output: Executive Brief Ready",
    answer:
      "Autonomous workflow completed in 380ms with full audit trail.",
  },
];

const BUILD_PIPELINE_STEPS = [
  { stage: "01 / SCHEMA", metric: "CMS Contract Synced", status: "PASS" },
  { stage: "02 / TOKENS", metric: "Monochrome Theme Verified", status: "PASS" },
  { stage: "03 / EDGE", metric: "Global Render 18ms", status: "LIVE" },
];

const BRAND_SPECIMEN_FRAMES = [
  {
    tag: "TYPOGRAPHY",
    headline: "Restraint signals real authority.",
    meta: "Grid 12 Col · Contrast 21:1",
  },
  {
    tag: "POSITIONING",
    headline: "Built to stand out in silence.",
    meta: "Editorial System · v2",
  },
  {
    tag: "SOCIAL ENGINE",
    headline: "High-signal stories that compound.",
    meta: "Multi-Channel Cadence",
  },
];

function LiveBentoVisual({
  presetKey,
  label,
}: {
  presetKey: BentoLivePresetKey;
  label?: string;
}) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setStepIndex((previous) => (previous + 1) % 3);
    }, 2600);

    return () => window.clearInterval(intervalId);
  }, []);

  if (presetKey === "ai-retrieval") {
    const current = AI_RETRIEVAL_STEPS[stepIndex];

    return (
      <div className="flex h-full min-h-64 flex-col justify-between border border-border bg-ink p-5 text-canvas">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-canvas/65">
          <span>{current.status}</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-pulse bg-canvas" />
            {label ?? "LIVE"}
          </span>
        </div>

        <div className="my-4 border border-canvas/20 bg-canvas p-4 text-ink">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            {current.source}
          </p>
          <p className="mt-2.5 text-sm font-medium leading-snug tracking-tight text-ink sm:text-base">
            {current.answer}
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] text-canvas/60">
          <span>{"<o> Intelligence"}</span>
          <span>0{stepIndex + 1} / 03</span>
        </div>
      </div>
    );
  }

  if (presetKey === "brand-specimen") {
    const current = BRAND_SPECIMEN_FRAMES[stepIndex];

    return (
      <div className="flex h-full min-h-64 flex-col justify-between border border-border bg-canvas p-5 text-ink">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-ink-muted">
          <span>{label ?? current.tag}</span>
          <span>0{stepIndex + 1} / 03</span>
        </div>

        <div className="my-4 border-y border-border py-5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            {current.tag}
          </p>
          <p className="mt-2 text-xl font-medium leading-tight tracking-tight text-ink sm:text-2xl">
            {current.headline}
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] text-ink-secondary">
          <span>{current.meta}</span>
          <span>{"<o>"}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-64 flex-col justify-between border border-border bg-ink p-5 text-canvas">
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-canvas/65">
        <span>{label ?? "BUILD PIPELINE"}</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse bg-canvas" />
          ACTIVE
        </span>
      </div>

      <div className="my-4 space-y-2">
        {BUILD_PIPELINE_STEPS.map((item, idx) => {
          const isCurrent = idx === stepIndex;

          return (
            <div
              key={item.stage}
              className={cn(
                "flex items-center justify-between border px-3 py-2.5 font-mono text-xs transition-colors duration-300",
                isCurrent
                  ? "border-canvas bg-canvas text-ink"
                  : "border-canvas/20 bg-transparent text-canvas/75",
              )}
            >
              <span>{item.stage}</span>
              <span className="hidden sm:inline">{item.metric}</span>
              <span>{item.status}</span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] text-canvas/60">
        <span>Next.js · Custom CMS</span>
        <span>Zero Drift</span>
      </div>
    </div>
  );
}

function MediaFrame({
  asset,
  className,
}: {
  asset: BentoMediaAsset;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-border bg-surface-elevated",
        className,
      )}
    >
      {asset.isVideo ? (
        <video
          src={asset.url}
          autoPlay
          loop
          muted
          playsInline
          aria-label={asset.alt}
          className="h-full w-full object-cover"
        />
      ) : (
        <img
          src={asset.url}
          alt={asset.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      )}

      {asset.caption && (
        <div className="absolute inset-x-0 bottom-0 bg-ink/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-canvas">
          {asset.caption}
        </div>
      )}
    </div>
  );
}

function CascadeBentoVisual({ items }: { items: BentoMediaAsset[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((previous) => (previous + 1) % items.length);
    }, 3200);

    return () => window.clearInterval(intervalId);
  }, [items.length]);

  if (items.length === 0) {
    return null;
  }

  const orderedItems = items.map(
    (_, offset) => items[(activeIndex + offset) % items.length],
  );
  const visibleStack = orderedItems.slice(0, 3);

  return (
    <div className="relative h-full min-h-64 border border-border bg-surface p-4">
      <div className="relative h-full min-h-56 w-full">
        {visibleStack
          .slice()
          .reverse()
          .map((asset, reversedIdx) => {
            const stackDepth = visibleStack.length - 1 - reversedIdx;
            const translatePx = stackDepth * 10;
            const scaleValue = 1 - stackDepth * 0.04;

            return (
              <div
                key={`${asset.url}-${stackDepth}`}
                style={{
                  transform: `translateY(${translatePx}px) scale(${scaleValue})`,
                  zIndex: 10 - stackDepth,
                  opacity: stackDepth === 0 ? 1 : 0.55 - stackDepth * 0.15,
                }}
                className="absolute inset-0 transition-all duration-500"
              >
                <MediaFrame asset={asset} className="h-full w-full" />
              </div>
            );
          })}
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          <span>Cascade Stack</span>
          <span>
            0{activeIndex + 1} / 0{items.length}
          </span>
        </div>
      )}
    </div>
  );
}

interface BentoSlotRendererProps {
  slot: BentoSlot;
  className?: string;
}

export function BentoSlotRenderer({ slot, className }: BentoSlotRendererProps) {
  if (slot.kind === "live") {
    return (
      <div className={cn("h-full", className)}>
        <LiveBentoVisual presetKey={slot.presetKey} label={slot.label} />
      </div>
    );
  }

  if (slot.kind === "cascade") {
    return (
      <div className={cn("h-full", className)}>
        <CascadeBentoVisual items={slot.items} />
      </div>
    );
  }

  return (
    <div className={cn("h-full min-h-56", className)}>
      <MediaFrame asset={slot.asset} className="h-full w-full" />
    </div>
  );
}