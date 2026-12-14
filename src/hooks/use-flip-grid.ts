"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";
import {
  HERO_ACTIVE_INVERSE_TILE_COUNT,
  HERO_FULL_FLIP_DURATION_MS,
  HERO_GRID_TILE_SIZE_PX,
  HERO_HOVER_LEAVE_FLIP_DURATION_MS,
  HERO_LOAD_WAVE_STEP_DELAY_MS,
  HERO_LOAD_WAVE_WRIGGLE_AMPLITUDE_MS,
  HERO_MOBILE_ACTIVE_INVERSE_TILE_COUNT,
  HERO_MOBILE_BREAKPOINT_PX,
  HERO_TEXT_FLIP_DURATION_MS,
  HERO_TEXT_WAVE_STEP_DELAY_MS,
  HERO_TRIPLET_FLIP_LENGTH,
  HERO_TRIPLET_FLIP_STAGGER_MS,
} from "@/constants/hero-grid-constants";
import {
  calculateGridDimensions,
  calculateOrganicWaveDelayMs,
  calculateTextZoneBounds,
  getTileKey,
  isTileInTextZone,
  pickRandomAvailableTileKeys,
  type GridDimensions,
  type TextZoneBounds,
} from "@/utils/hero-grid-utils";

export type FlipTileAnimationMode =
  | "none"
  | "full-load"
  | "hover-leave"
  | "protected-wave"
  | "ambient-flip";

export interface FlipTileTransientAnimation {
  mode: FlipTileAnimationMode;
  delayMs: number;
  durationMs: number;
  nonce: number;
}

export interface UseFlipGridOptions {
  containerRef: RefObject<HTMLElement | null>;
  tileSizePx?: number;
  activeInverseTileCount?: number;
  mobileActiveInverseTileCount?: number;
  isProtectedZoneEnabled?: boolean;
  protectedZoneColRatio?: number;
  protectedZoneRowRatio?: number;
  isLoadWaveEnabled?: boolean;
}

export interface FlipGridTileDescriptor {
  row: number;
  col: number;
  key: string;
}

function resolveTargetInverseTileCount(
  widthPx: number,
  desktopCount: number,
  mobileCount: number,
): number {
  if (widthPx > 0 && widthPx < HERO_MOBILE_BREAKPOINT_PX) {
    return Math.min(desktopCount, mobileCount);
  }
  return desktopCount;
}

export function useFlipGrid({
  containerRef,
  tileSizePx = HERO_GRID_TILE_SIZE_PX,
  activeInverseTileCount = HERO_ACTIVE_INVERSE_TILE_COUNT,
  mobileActiveInverseTileCount = HERO_MOBILE_ACTIVE_INVERSE_TILE_COUNT,
  isProtectedZoneEnabled = true,
  protectedZoneColRatio = 0.64,
  protectedZoneRowRatio = 0.48,
  isLoadWaveEnabled = true,
}: UseFlipGridOptions) {
  const [dimensions, setDimensions] = useState<GridDimensions>({
    rows: 12,
    cols: 22,
  });
  const [restingInverseKeys, setRestingInverseKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const [hoveredKeys, setHoveredKeys] = useState<Set<string>>(() => new Set());
  const [transientAnimations, setTransientAnimations] = useState<
    Record<string, FlipTileTransientAnimation>
  >({});

  const controllerRef = useRef<{
    animationNonce: number;
    isPointerDown: boolean;
    lastSlidTileKey: string | null;
    cleanupTimers: Map<string, number>;
  } | null>(null);

  const getController = useCallback(() => {
    if (!controllerRef.current || typeof controllerRef.current !== "object") {
      controllerRef.current = {
        animationNonce: 0,
        isPointerDown: false,
        lastSlidTileKey: null,
        cleanupTimers: new Map<string, number>(),
      };
    }
    return controllerRef.current;
  }, []);

  const protectedBounds: TextZoneBounds = useMemo(() => {
    if (!isProtectedZoneEnabled) {
      return { startRow: -1, endRow: -1, startCol: -1, endCol: -1 };
    }
    return calculateTextZoneBounds(dimensions.rows, dimensions.cols, {
      colRatio: protectedZoneColRatio,
      rowRatio: protectedZoneRowRatio,
    });
  }, [
    dimensions.cols,
    dimensions.rows,
    isProtectedZoneEnabled,
    protectedZoneColRatio,
    protectedZoneRowRatio,
  ]);

  const isProtectedTile = useCallback(
    (row: number, col: number): boolean => {
      if (!isProtectedZoneEnabled) {
        return false;
      }
      return isTileInTextZone(row, col, protectedBounds);
    },
    [isProtectedZoneEnabled, protectedBounds],
  );

  const clearTileTimer = useCallback(
    (key: string) => {
      const controller = getController();
      const existingTimer = controller.cleanupTimers.get(key);
      if (existingTimer !== undefined) {
        window.clearTimeout(existingTimer);
        controller.cleanupTimers.delete(key);
      }
    },
    [getController],
  );

  const triggerTransientAnimation = useCallback(
    (
      key: string,
      mode: FlipTileAnimationMode,
      delayMs: number,
      durationMs: number,
    ) => {
      const controller = getController();
      clearTileTimer(key);
      controller.animationNonce += 1;
      const nonce = controller.animationNonce;

      setTransientAnimations((previous) => ({
        ...previous,
        [key]: { mode, delayMs, durationMs, nonce },
      }));

      const timerId = window.setTimeout(() => {
        setTransientAnimations((previous) => {
          const current = previous[key];
          if (!current || current.nonce !== nonce) {
            return previous;
          }
          const next = { ...previous };
          delete next[key];
          return next;
        });
        controller.cleanupTimers.delete(key);
      }, delayMs + durationMs + 50);

      controller.cleanupTimers.set(key, timerId);
    },
    [clearTileTimer, getController],
  );

  // Run organic wriggling diagonal wave on initial load & seed resting inverse tiles
  useEffect(() => {
    const containerElement = containerRef.current;
    if (!containerElement) {
      return;
    }

    const rect = containerElement.getBoundingClientRect();
    const measuredWidth = rect.width || window.innerWidth;
    const measuredHeight = rect.height || window.innerHeight - 80;
    const nextDimensions = calculateGridDimensions(
      measuredWidth,
      measuredHeight,
      tileSizePx,
    );
    setDimensions(nextDimensions);

    const bounds = isProtectedZoneEnabled
      ? calculateTextZoneBounds(nextDimensions.rows, nextDimensions.cols, {
          colRatio: protectedZoneColRatio,
          rowRatio: protectedZoneRowRatio,
        })
      : { startRow: -1, endRow: -1, startCol: -1, endCol: -1 };

    let maxWaveDelayMs = 0;

    const waveRowCount = isLoadWaveEnabled ? nextDimensions.rows : 0;

    for (let row = 0; row < waveRowCount; row += 1) {
      for (let col = 0; col < nextDimensions.cols; col += 1) {
        if (isProtectedZoneEnabled && isTileInTextZone(row, col, bounds)) {
          continue;
        }

        const key = getTileKey(row, col);
        const delayMs = calculateOrganicWaveDelayMs(
          row,
          col,
          HERO_LOAD_WAVE_STEP_DELAY_MS,
          HERO_LOAD_WAVE_WRIGGLE_AMPLITUDE_MS,
        );

        if (delayMs > maxWaveDelayMs) {
          maxWaveDelayMs = delayMs;
        }

        triggerTransientAnimation(
          key,
          "full-load",
          delayMs,
          HERO_FULL_FLIP_DURATION_MS,
        );
      }
    }

    const targetInverseCount = resolveTargetInverseTileCount(
      measuredWidth,
      activeInverseTileCount,
      mobileActiveInverseTileCount,
    );

    const seedTimerId = window.setTimeout(() => {
      const initialInverseKeys = pickRandomAvailableTileKeys(
        nextDimensions.rows,
        nextDimensions.cols,
        bounds,
        new Set(),
        targetInverseCount,
      );
      setRestingInverseKeys(new Set(initialInverseKeys));
    }, Math.min(maxWaveDelayMs + 280, 1800));

    return () => {
      window.clearTimeout(seedTimerId);
    };
  }, [
    activeInverseTileCount,
    containerRef,
    isLoadWaveEnabled,
    isProtectedZoneEnabled,
    mobileActiveInverseTileCount,
    protectedZoneColRatio,
    protectedZoneRowRatio,
    tileSizePx,
    triggerTransientAnimation,
  ]);

  // Recalculate dimensions and resting inverse tile cap smoothly on resize
  useEffect(() => {
    const handleResize = () => {
      const containerElement = containerRef.current;
      if (!containerElement) {
        return;
      }
      const rect = containerElement.getBoundingClientRect();
      const nextDimensions = calculateGridDimensions(
        rect.width,
        rect.height,
        tileSizePx,
      );
      setDimensions(nextDimensions);

      const targetInverseCount = resolveTargetInverseTileCount(
        rect.width || window.innerWidth,
        activeInverseTileCount,
        mobileActiveInverseTileCount,
      );
      const nextBounds = isProtectedZoneEnabled
        ? calculateTextZoneBounds(nextDimensions.rows, nextDimensions.cols, {
            colRatio: protectedZoneColRatio,
            rowRatio: protectedZoneRowRatio,
          })
        : { startRow: -1, endRow: -1, startCol: -1, endCol: -1 };

      setRestingInverseKeys((previous) => {
        if (previous.size === 0 || previous.size === targetInverseCount) {
          return previous;
        }
        if (previous.size > targetInverseCount) {
          return new Set(Array.from(previous).slice(0, targetInverseCount));
        }
        const neededCount = targetInverseCount - previous.size;
        const additionalKeys = pickRandomAvailableTileKeys(
          nextDimensions.rows,
          nextDimensions.cols,
          nextBounds,
          previous,
          neededCount,
        );
        if (additionalKeys.length === 0) {
          return previous;
        }
        const next = new Set(previous);
        additionalKeys.forEach((key) => next.add(key));
        return next;
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [
    activeInverseTileCount,
    containerRef,
    isProtectedZoneEnabled,
    mobileActiveInverseTileCount,
    protectedZoneColRatio,
    protectedZoneRowRatio,
    tileSizePx,
  ]);

  // Cleanup active timers on unmount
  useEffect(() => {
    return () => {
      const controller = controllerRef.current;
      if (controller && typeof controller === "object") {
        controller.cleanupTimers.forEach((timerId) =>
          window.clearTimeout(timerId),
        );
        controller.cleanupTimers.clear();
      }
    };
  }, []);

  const triggerProtectedZoneWave = useCallback(() => {
    if (!isProtectedZoneEnabled) {
      return;
    }

    for (
      let row = protectedBounds.startRow;
      row <= protectedBounds.endRow;
      row += 1
    ) {
      for (
        let col = protectedBounds.startCol;
        col <= protectedBounds.endCol;
        col += 1
      ) {
        const key = getTileKey(row, col);
        const relativeDelay =
          (row -
            protectedBounds.startRow +
            (col - protectedBounds.startCol)) *
          HERO_TEXT_WAVE_STEP_DELAY_MS;

        triggerTransientAnimation(
          key,
          "protected-wave",
          relativeDelay,
          HERO_TEXT_FLIP_DURATION_MS,
        );
      }
    }
  }, [isProtectedZoneEnabled, protectedBounds, triggerTransientAnimation]);

  const triggerRandomTripletFlip = useCallback(() => {
    if (dimensions.cols < HERO_TRIPLET_FLIP_LENGTH) {
      return;
    }

    for (let attempt = 0; attempt < 24; attempt += 1) {
      const row = Math.floor(Math.random() * dimensions.rows);
      const startCol = Math.floor(
        Math.random() * (dimensions.cols - HERO_TRIPLET_FLIP_LENGTH + 1),
      );
      const tripletKeys: string[] = [];

      for (let offset = 0; offset < HERO_TRIPLET_FLIP_LENGTH; offset += 1) {
        const col = startCol + offset;
        const key = getTileKey(row, col);
        const isTileBusy =
          isProtectedTile(row, col) ||
          restingInverseKeys.has(key) ||
          hoveredKeys.has(key) ||
          key in transientAnimations;
        if (isTileBusy) {
          break;
        }
        tripletKeys.push(key);
      }

      if (tripletKeys.length === HERO_TRIPLET_FLIP_LENGTH) {
        tripletKeys.forEach((key, index) => {
          triggerTransientAnimation(
            key,
            "ambient-flip",
            index * HERO_TRIPLET_FLIP_STAGGER_MS,
            HERO_FULL_FLIP_DURATION_MS,
          );
        });
        return;
      }
    }
  }, [
    dimensions.cols,
    dimensions.rows,
    hoveredKeys,
    isProtectedTile,
    restingInverseKeys,
    transientAnimations,
    triggerTransientAnimation,
  ]);

  const handleTileEnter = useCallback(
    (row: number, col: number) => {
      if (isProtectedTile(row, col)) {
        return;
      }

      const key = getTileKey(row, col);

      if (restingInverseKeys.has(key)) {
        setRestingInverseKeys((previous) => {
          const next = new Set(previous);
          next.delete(key);

          const excluded = new Set(next);
          excluded.add(key);
          hoveredKeys.forEach((hoveredKey) => excluded.add(hoveredKey));

          const [replacementKey] = pickRandomAvailableTileKeys(
            dimensions.rows,
            dimensions.cols,
            protectedBounds,
            excluded,
            1,
          );

          if (replacementKey) {
            next.add(replacementKey);
          }

          return next;
        });

        triggerTransientAnimation(
          key,
          "hover-leave",
          0,
          HERO_HOVER_LEAVE_FLIP_DURATION_MS,
        );
        return;
      }

      clearTileTimer(key);
      setTransientAnimations((previous) => {
        if (!previous[key]) {
          return previous;
        }
        const next = { ...previous };
        delete next[key];
        return next;
      });

      setHoveredKeys((previous) => {
        if (previous.has(key)) {
          return previous;
        }
        const next = new Set(previous);
        next.add(key);
        return next;
      });
    },
    [
      clearTileTimer,
      dimensions.cols,
      dimensions.rows,
      hoveredKeys,
      isProtectedTile,
      protectedBounds,
      restingInverseKeys,
      triggerTransientAnimation,
    ],
  );

  const handleTileLeave = useCallback(
    (row: number, col: number) => {
      if (isProtectedTile(row, col)) {
        return;
      }

      const key = getTileKey(row, col);

      setHoveredKeys((previous) => {
        if (!previous.has(key)) {
          return previous;
        }
        const next = new Set(previous);
        next.delete(key);

        triggerTransientAnimation(
          key,
          "hover-leave",
          0,
          HERO_HOVER_LEAVE_FLIP_DURATION_MS,
        );

        return next;
      });
    },
    [isProtectedTile, triggerTransientAnimation],
  );

  const handleSlideOverPoint = useCallback(
    (clientX: number, clientY: number) => {
      const targetElement = document.elementFromPoint(clientX, clientY);
      if (!(targetElement instanceof HTMLElement)) {
        return;
      }

      const tileElement = targetElement.closest<HTMLElement>("[data-grid-tile]");
      if (!tileElement) {
        return;
      }

      const rowAttr = tileElement.dataset.row;
      const colAttr = tileElement.dataset.col;
      if (rowAttr === undefined || colAttr === undefined) {
        return;
      }

      const controller = getController();
      const row = Number(rowAttr);
      const col = Number(colAttr);
      const key = getTileKey(row, col);

      if (controller.lastSlidTileKey === key) {
        return;
      }

      if (controller.lastSlidTileKey) {
        const [prevRow, prevCol] = controller.lastSlidTileKey
          .split("-")
          .map(Number);
        handleTileLeave(prevRow, prevCol);
      }

      controller.lastSlidTileKey = key;
      handleTileEnter(row, col);
    },
    [getController, handleTileEnter, handleTileLeave],
  );

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const controller = getController();
      controller.isPointerDown = true;
      handleSlideOverPoint(event.clientX, event.clientY);
    },
    [getController, handleSlideOverPoint],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const controller = getController();
      if (!controller.isPointerDown && event.pointerType !== "mouse") {
        return;
      }
      if (event.pointerType !== "mouse") {
        handleSlideOverPoint(event.clientX, event.clientY);
      }
    },
    [getController, handleSlideOverPoint],
  );

  const handlePointerUp = useCallback(() => {
    const controller = getController();
    controller.isPointerDown = false;
    if (controller.lastSlidTileKey) {
      const [prevRow, prevCol] = controller.lastSlidTileKey
        .split("-")
        .map(Number);
      handleTileLeave(prevRow, prevCol);
      controller.lastSlidTileKey = null;
    }
  }, [getController, handleTileLeave]);

  const tiles: FlipGridTileDescriptor[] = useMemo(() => {
    const items: FlipGridTileDescriptor[] = [];
    for (let row = 0; row < dimensions.rows; row += 1) {
      for (let col = 0; col < dimensions.cols; col += 1) {
        items.push({ row, col, key: getTileKey(row, col) });
      }
    }
    return items;
  }, [dimensions.cols, dimensions.rows]);

  return {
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
  };
}