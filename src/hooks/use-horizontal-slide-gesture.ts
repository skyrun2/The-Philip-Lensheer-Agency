"use client";

import { useEffect, useRef } from "react";

export interface UseHorizontalSlideGestureOptions {
  /** Called continuously as the user scrolls or drags horizontally (deltaPx > 0 advances forward) */
  onScrubDelta: (deltaPx: number) => void;
  /** Called when wheel stream goes idle or pointer drag ends so the slider can snap to nearest slide */
  onScrubEnd: () => void;
  /** Called on keyboard ArrowRight */
  onStepNext: () => void;
  /** Called on keyboard ArrowLeft */
  onStepPrev: () => void;
  /** Enable/disable gesture listening (default: true) */
  isEnabled?: boolean;
  /** Idle timeout in ms after last wheel event before snapping to nearest slide (default: 150) */
  wheelIdleTimeoutMs?: number;
}

/**
 * Continuous horizontal scrub gesture hook supporting:
 * - Trackpad horizontal two-finger scroll & Shift+Wheel (leaves vertical page scroll untouched)
 * - Touch swipe & desktop pointer drag (with click-suppression after drag)
 * - Left/Right arrow keys when focused inside the slider region
 */
export function useHorizontalSlideGesture({
  onScrubDelta,
  onScrubEnd,
  onStepNext,
  onStepPrev,
  isEnabled = true,
  wheelIdleTimeoutMs = 150,
}: UseHorizontalSlideGestureOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const didDragRef = useRef(false);

  const stateRef = useRef({
    wheelIdleTimer: null as number | null,
    isWheelScrubbing: false,
    isPointerDown: false,
    pointerStartX: 0,
    pointerStartY: 0,
    lastPointerX: 0,
    isHorizontalDrag: false,
  });

  const callbacksRef = useRef({
    onScrubDelta,
    onScrubEnd,
    onStepNext,
    onStepPrev,
  });
  callbacksRef.current = {
    onScrubDelta,
    onScrubEnd,
    onStepNext,
    onStepPrev,
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !isEnabled) return;

    const s = stateRef.current;

    const handleWheel = (event: WheelEvent) => {
      const horizontalDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.shiftKey
            ? event.deltaY
            : 0;

      if (Math.abs(horizontalDelta) <= 0.5) {
        return;
      }

      event.preventDefault();

      // Detect macOS/Windows trackpad kinetic inertia tail after fingers lift:
      // Active two-finger contact produces large/accelerating deltas; once fingers leave
      // the trackpad, momentum events decay smoothly to sub-pixel/low deltas (< 4px).
      const absDelta = Math.abs(horizontalDelta);
      if (s.isWheelScrubbing && absDelta < 3.5 && s.wheelIdleTimer !== null) {
        return;
      }

      s.isWheelScrubbing = true;
      callbacksRef.current.onScrubDelta(horizontalDelta);

      if (s.wheelIdleTimer !== null) {
        window.clearTimeout(s.wheelIdleTimer);
      }
      s.wheelIdleTimer = window.setTimeout(() => {
        s.isWheelScrubbing = false;
        s.wheelIdleTimer = null;
        callbacksRef.current.onScrubEnd();
      }, 90);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      if (s.wheelIdleTimer !== null) {
        window.clearTimeout(s.wheelIdleTimer);
        s.wheelIdleTimer = null;
      }
      s.isWheelScrubbing = false;
      s.isPointerDown = true;
      s.pointerStartX = event.clientX;
      s.pointerStartY = event.clientY;
      s.lastPointerX = event.clientX;
      s.isHorizontalDrag = false;
      didDragRef.current = false;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!s.isPointerDown) return;

      const totalDx = event.clientX - s.pointerStartX;
      const totalDy = event.clientY - s.pointerStartY;

      if (
        !s.isHorizontalDrag &&
        Math.abs(totalDx) > 6 &&
        Math.abs(totalDx) > Math.abs(totalDy)
      ) {
        s.isHorizontalDrag = true;
        didDragRef.current = true;
        s.lastPointerX = event.clientX;
        return;
      }

      if (s.isHorizontalDrag) {
        const frameDx = event.clientX - s.lastPointerX;
        s.lastPointerX = event.clientX;
        // Dragging pointer left (frameDx < 0) advances forward (positive scrub delta)
        callbacksRef.current.onScrubDelta(-frameDx);
      }
    };

    const handlePointerUp = () => {
      if (!s.isPointerDown) return;
      const wasHorizontalDrag = s.isHorizontalDrag;
      s.isPointerDown = false;
      s.isHorizontalDrag = false;

      if (wasHorizontalDrag) {
        callbacksRef.current.onScrubEnd();
      }

      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        callbacksRef.current.onStepNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        callbacksRef.current.onStepPrev();
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    el.addEventListener("keydown", handleKeyDown);

    return () => {
      if (s.wheelIdleTimer !== null) {
        window.clearTimeout(s.wheelIdleTimer);
        s.wheelIdleTimer = null;
      }
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      el.removeEventListener("keydown", handleKeyDown);
    };
  }, [isEnabled, wheelIdleTimeoutMs]);

  return { containerRef, didDragRef };
}