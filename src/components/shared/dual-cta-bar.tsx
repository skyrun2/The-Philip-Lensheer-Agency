"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { cn } from "@/utils/cn";

export const DEFAULT_DUAL_CTA_EASE = [0.22, 1, 0.36, 1] as const;

export interface DualCtaAction {
  label: string;
  href: string;
  showArrow?: boolean;
  className?: string;
}

export interface DualCtaAnimationConfig {
  /** Prompt entry direction: "up" rises from baseline (default), "left", or "right" */
  promptDirection?: "up" | "left" | "right";
  /** Prompt initial offset in pixels (default: 24) */
  promptOffsetPx?: number;
  /** Prompt animation duration in seconds (default: 0.68) */
  promptDuration?: number;
  /** Prompt animation delay in seconds (default: 0) */
  promptDelay?: number;
  /** Buttons entry direction: "left" slides from left (default), "right", or "up" */
  buttonsDirection?: "left" | "right" | "up";
  /** Buttons initial offset in pixels (default: 48) */
  buttonsOffsetPx?: number;
  /** Buttons animation duration in seconds (default: 0.76) */
  buttonsDuration?: number;
  /** Buttons animation delay in seconds (default: 0.35) */
  buttonsDelay?: number;
  /** Cubic bezier easing tuple (default: [0.22, 1, 0.36, 1]) */
  ease?: readonly [number, number, number, number];
  /** Viewport visibility ratio (0..1) required to trigger (default: 0.25) */
  viewportAmount?: number;
  /** Whether the entrance animation runs only once (default: true) */
  once?: boolean;
}

export interface DualCtaBarProps {
  prompt: string;
  primaryAction: DualCtaAction;
  secondaryAction?: DualCtaAction;
  animation?: DualCtaAnimationConfig;
  className?: string;
  promptClassName?: string;
  buttonsWrapperClassName?: string;
}

function getDirectionalInitial(
  direction: "up" | "left" | "right",
  offsetPx: number,
) {
  if (direction === "left") {
    return { x: -Math.abs(offsetPx), y: 0, opacity: 0 };
  }
  if (direction === "right") {
    return { x: Math.abs(offsetPx), y: 0, opacity: 0 };
  }
  return { x: 0, y: Math.abs(offsetPx), opacity: 0 };
}

export function DualCtaBar({
  prompt,
  primaryAction,
  secondaryAction,
  animation,
  className,
  promptClassName,
  buttonsWrapperClassName,
}: DualCtaBarProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const {
    promptDirection = "up",
    promptOffsetPx = 24,
    promptDuration = 0.68,
    promptDelay = 0,
    buttonsDirection = "left",
    buttonsOffsetPx = 48,
    buttonsDuration = 0.76,
    buttonsDelay = 0.35,
    ease = DEFAULT_DUAL_CTA_EASE,
    viewportAmount = 0.25,
    once = true,
  } = animation ?? {};

  const isInView = useInView(containerRef, {
    once,
    amount: viewportAmount,
  });

  const promptInitial = getDirectionalInitial(promptDirection, promptOffsetPx);
  const buttonsInitial = getDirectionalInitial(
    buttonsDirection,
    buttonsOffsetPx,
  );
  const settledTarget = { x: 0, y: 0, opacity: 1 };

  return (
    <div
      ref={containerRef}
      className={cn(
        "mt-16 flex flex-col justify-between gap-8 border-t border-border pt-10 sm:flex-row sm:items-end",
        className,
      )}
    >
      <div>
        <div className="overflow-hidden">
          <motion.p
            initial={promptInitial}
            animate={isInView ? settledTarget : promptInitial}
            transition={{
              duration: promptDuration,
              delay: promptDelay,
              ease,
            }}
            className={cn(
              "font-mono text-xs uppercase tracking-widest text-ink-muted",
              promptClassName,
            )}
          >
            {prompt}
          </motion.p>
        </div>

        <motion.div
          initial={buttonsInitial}
          animate={isInView ? settledTarget : buttonsInitial}
          transition={{
            duration: buttonsDuration,
            delay: buttonsDelay,
            ease,
          }}
          className={cn(
            "mt-5 flex flex-wrap items-center gap-4",
            buttonsWrapperClassName,
          )}
        >
          <Link
            href={primaryAction.href}
            className={cn(
              "inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-sm font-medium tracking-tight text-canvas transition-opacity hover:opacity-85",
              primaryAction.className,
            )}
          >
            <span>{primaryAction.label}</span>
            {(primaryAction.showArrow ?? true) && (
              <span aria-hidden="true">→</span>
            )}
          </Link>

          {secondaryAction && (
            <Link
              href={secondaryAction.href}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border border-border-strong bg-canvas px-6 py-3.5 text-sm font-medium tracking-tight text-ink transition-colors hover:bg-ink hover:text-canvas",
                secondaryAction.className,
              )}
            >
              <span>{secondaryAction.label}</span>
              {(secondaryAction.showArrow ?? true) && (
                <span aria-hidden="true">→</span>
              )}
            </Link>
          )}
        </motion.div>
      </div>
    </div>
  );
}