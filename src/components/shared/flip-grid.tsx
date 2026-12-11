"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from "react";
import {
  HERO_ACTIVE_INVERSE_TILE_COUNT,
  HERO_GRID_TILE_SIZE_PX,
  HERO_HALF_FLIP_DURATION_MS,
} from "@/constants/hero-grid-constants";
import { useFlipGrid } from "@/hooks/use-flip-grid";
import { cn } from "@/utils/cn";

export interface FlipGridHandle {
  triggerProtectedZoneWave: () => void;
  triggerRandomTripletFlip: () => void;
}

export interface FlipGridProps {
  tileSizePx?: number;
  activeInverseTileCount?: number;
  isProtectedZoneEnabled?: boolean;
  protectedZoneColRatio?: number;
  protectedZoneRowRatio?: number;
  isLoadWaveEnabled?: boolean;
  protectedZoneAriaLabel?: string;
  onProtectedZoneClick?: () => void;
  protectedZoneClassName?: string;
  children?: ReactNode;
  className?: string;
}

export const FlipGrid = forwardRef<FlipGridHandle, FlipGridProps>(
  function FlipGrid(
    {
      tileSizePx = HERO_GRID_TILE_SIZE_PX,
      activeInverseTileCount = HERO_ACTIVE_INVERSE_TILE_COUNT,
      isProtectedZoneEnabled = true,
      protectedZoneColRatio = 0.64,
      protectedZoneRowRatio = 0.48,
      isLoadWaveEnabled = true,
      protectedZoneAriaLabel = "Interactive center zone",
      onProtectedZoneClick,
      protectedZoneClassName,
      children,
      className,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);

    const {
      dimensions,
      tiles,
      protectedBounds,
      restingInverseKeys,
      hoveredKeys,
      transientAnimations,
      isProtectedTile,
      triggerProtectedZoneWave,
      triggerRandomTripletFlip,
      handleTileEnter,
      handleTileLeave,
      handlePointerDown,
      handlePointerMove,
      handlePointerUp,
    } = useFlipGrid({
      containerRef,
      tileSizePx,
      activeInverseTileCount,
      isProtectedZoneEnabled,
      protectedZoneColRatio,
      protectedZoneRowRatio,
      isLoadWaveEnabled,
    });

    useImperativeHandle(
      ref,
      () => ({
        triggerProtectedZoneWave,
        triggerRandomTripletFlip,
      }),
      [triggerProtectedZoneWave, triggerRandomTripletFlip],
    );

    const protectedLeftPercent =
      (protectedBounds.startCol / dimensions.cols) * 100;
    const protectedTopPercent =
      (protectedBounds.startRow / dimensions.rows) * 100;
    const protectedWidthPercent =
      ((protectedBounds.endCol - protectedBounds.startCol + 1) /
        dimensions.cols) *
      100;
    const protectedHeightPercent =
      ((protectedBounds.endRow - protectedBounds.startRow + 1) /
        dimensions.rows) *
      100;

    return (
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "relative h-full w-full overflow-hidden bg-canvas select-none touch-pan-y",
          className,
        )}
      >
        <div
          className="grid h-full w-full"
          style={{
            gridTemplateColumns: `repeat(${dimensions.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${dimensions.rows}, minmax(0, 1fr))`,
          }}
        >
          {tiles.map(({ row, col, key }) => {
            const isProtected = isProtectedTile(row, col);
            const transient = transientAnimations[key];
            const isInverseResting =
              !isProtected &&
              (hoveredKeys.has(key) || restingInverseKeys.has(key));

            const animationClassName =
              transient?.mode === "hover-leave"
                ? "hero-tile-anim-leave"
                : transient
                  ? "hero-tile-anim-full"
                  : isInverseResting
                    ? "hero-tile-inverse"
                    : "hero-tile-normal";

            return (
              <div
                key={`${key}-${transient?.nonce ?? 0}`}
                data-grid-tile="true"
                data-row={row}
                data-col={col}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    handleTileEnter(row, col);
                  }
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") {
                    handleTileLeave(row, col);
                  }
                }}
                onClick={() => {
                  if (isProtected && onProtectedZoneClick) {
                    onProtectedZoneClick();
                  }
                }}
                style={
                  transient
                    ? {
                        animationDelay: `${transient.delayMs}ms`,
                        animationDuration: `${transient.durationMs}ms`,
                      }
                    : {
                        transitionDuration: `${HERO_HALF_FLIP_DURATION_MS}ms`,
                      }
                }
                className={cn(
                  "hero-tile-base border-r border-b border-border/20",
                  animationClassName,
                  isProtected && onProtectedZoneClick && "cursor-pointer",
                )}
              />
            );
          })}
        </div>

        {isProtectedZoneEnabled && children && (
          <div
            onClick={onProtectedZoneClick}
            role={onProtectedZoneClick ? "button" : undefined}
            tabIndex={onProtectedZoneClick ? 0 : undefined}
            onKeyDown={(event) => {
              if (
                onProtectedZoneClick &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                onProtectedZoneClick();
              }
            }}
            aria-label={
              onProtectedZoneClick ? protectedZoneAriaLabel : undefined
            }
            style={{
              left: `${protectedLeftPercent}%`,
              top: `${protectedTopPercent}%`,
              width: `${protectedWidthPercent}%`,
              height: `${protectedHeightPercent}%`,
            }}
            className={cn(
              "absolute z-10 flex items-center justify-center px-4 text-center",
              onProtectedZoneClick && "cursor-pointer",
              protectedZoneClassName,
            )}
          >
            {children}
          </div>
        )}
      </div>
    );
  },
);