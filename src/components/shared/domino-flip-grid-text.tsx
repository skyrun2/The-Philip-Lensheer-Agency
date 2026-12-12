"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "@/utils/cn";

export interface DominoFlipGridTextProps {
  /** Single-line phrase rendered one character per grid tile */
  text: string;
  /** Delay in ms between each tile's domino flip from left to right (default: 48) */
  dominoStepDelayMs?: number;
  /** Duration in ms for each tile's flip animation (default: 680) */
  flipDurationMs?: number;
  /** Initial pause in ms before the domino sequence starts on mount (default: 180) */
  initialDelayMs?: number;
  /** Visual surface variant: opaque monochrome canvas or translucent tinted overlay */
  variant?: "default" | "translucent-overlay";
  /** Optional external trigger override so parent sequences can gate start */
  startTriggered?: boolean;
  /** Optional accessible label override */
  ariaLabel?: string;
  className?: string;
}

/**
 * Reusable single-line domino flip-grid display banner.
 * Each character sits inside an individual tile on a crisp white (canvas) grid
 * or a translucent monochrome-tinted glass grid over photographic heroes.
 * On trigger, tiles flip left-to-right in a domino wave and reveal ultra-bold,
 * slanted monumental characters rising from their baseline mask.
 */
export function DominoFlipGridText({
  text,
  dominoStepDelayMs = 48,
  flipDurationMs = 680,
  initialDelayMs = 180,
  variant = "default",
  startTriggered,
  ariaLabel,
  className,
}: DominoFlipGridTextProps) {
  const [internalTriggered, setInternalTriggered] = useState(false);
  const isControlled = typeof startTriggered === "boolean";
  const hasTriggered = isControlled ? startTriggered : internalTriggered;
  const isTranslucent = variant === "translucent-overlay";

  useEffect(() => {
    if (isControlled) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setInternalTriggered(true);
    }, initialDelayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [initialDelayMs, isControlled]);

  const characters = Array.from(text);
  const columnCount = Math.max(1, characters.length);
  const gridStyle: CSSProperties = {
    gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
    ["--tile-font-size" as string]: `calc(100vw / ${columnCount} * 0.72)`,
  };

  return (
    <div
      role="img"
      aria-label={ariaLabel ?? text}
      className={cn(
        "w-full overflow-hidden border-b select-none",
        isTranslucent
          ? "border-canvas/20 bg-black/35"
          : "border-border bg-canvas",
        className,
      )}
    >
      <div
        className="grid w-full"
        style={gridStyle}
      >
        {characters.map((char, index) => {
          const isSpace = char === " ";
          const tileDelayMs = index * dominoStepDelayMs;
          // Character rises out of its baseline right as its tile completes the flip
          const charRevealDelayMs =
            tileDelayMs + Math.round(flipDurationMs * 0.62);

          return (
            <div
              key={`${index}-${char}`}
              aria-hidden="true"
              className={cn(
                "relative flex aspect-[0.78/1] w-full items-center justify-center overflow-hidden border-r last:border-r-0 sm:aspect-[0.86/1] min-[1300px]:min-h-28",
                isTranslucent
                  ? "border-canvas/20 bg-transparent"
                  : "border-border/25 bg-canvas",
              )}
            >
              <div
                style={
                  hasTriggered
                    ? {
                        animationDelay: `${tileDelayMs}ms`,
                        animationDuration: `${flipDurationMs}ms`,
                      }
                    : undefined
                }
                className={cn(
                  "hero-tile-base absolute inset-0",
                  isTranslucent
                    ? hasTriggered
                      ? "hero-tile-anim-translucent"
                      : "hero-tile-translucent-normal"
                    : hasTriggered
                      ? "hero-tile-anim-full bg-canvas"
                      : "hero-tile-normal bg-canvas",
                )}
              />

              {!isSpace && (
                <span className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden">
                  <span
                    style={
                      hasTriggered
                        ? {
                            transitionDelay: `${charRevealDelayMs}ms`,
                          }
                        : undefined
                    }
                    className={cn(
                      "block w-full text-center font-sans text-[length:var(--tile-font-size)] font-black italic leading-none tracking-normal uppercase transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] min-[1300px]:text-[clamp(3.15rem,4.35vw,5.25rem)]",
                      isTranslucent ? "text-canvas drop-shadow-xs" : "text-ink",
                      hasTriggered
                        ? "translate-y-0 opacity-100"
                        : "translate-y-[115%] opacity-0",
                    )}
                  >
                    {char}
                  </span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}