"use client";

import { useEffect, useRef } from "react";

export interface UseHorizontalSlideGestureOptions {
  /** Called when user swipes/scrolls left-to-right or advances forward */
  onStepNext: () => void;
  /** Called when user swipes/scrolls right-to-left or steps backward */
  onStepPrev: () => void;
  /** Enable/disable gesture listening (default: true) */
  isEnabled?: boolean;
  /** Minimum accumulated wheel deltaX before triggering a step (default: 44) */
  wheelThresholdPx?: number;
  /** Minimum pointer drag distance before triggering a step (default: 48) */
  dragThresholdPx?: number;
  /** Cooldown in ms between discrete steps to absorb trackpad inertia (default: 360) */
  cooldownMs?: number;
}

/**
 * Global horizontal slide gesture hook supporting:
 * - Trackpad horizontal two-finger scroll & Shift+Wheel
 * - Touch swipe & desktop pointer drag (with click-suppression after drag)
 * - Left/Right arrow keys when focused inside the slider region
 */
export function useHorizontalSlideGesture({
  onStepNext,
  onStepPrev,
  isEnabled = true,
  wheelThresholdPx = 44,
  dragThresholdPx = 48,
  cooldownMs = 360,
}: UseHorizontalSlideGestureOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const didDragRef = useRef(false);

  const stateRef = useRef({
    wheelAccumulator: 0,
    lastStepTime: 0,
    isPointerDown: false,
    pointerStartX: 0,
    pointerStartY: 0,
    isHorizontalDrag: false,
    didTriggerDragStep: false,
  });

  const callbacksRef = useRef({ onStepNext, onStepPrev });
  callbacksRef.current = { onStepNext, onStepPrev };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !isEnabled) return;

    const triggerStep = (direction: "next" | "prev") => {
      const now = performance.now();
      if (now - stateRef.current.lastStepTime < cooldownMs) {
        return;
      }
      stateRef.current.lastStepTime = now;
      stateRef.current.wheelAccumulator = 0;
      if (direction === "next") {
        callbacksRef.current.onStepNext();
      } else {
        callbacksRef.current.onStepPrev();
      }
    };

    const handleWheel = (event: WheelEvent) => {
      const horizontalDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.shiftKey
            ? event.deltaY
            : 0;

      if (Math.abs(horizontalDelta) <= 1) {
        return;
      }

      event.preventDefault();
      stateRef.current.wheelAccumulator += horizontalDelta;

      if (Math.abs(stateRef.current.wheelAccumulator) >= wheelThresholdPx) {
        const direction =
          stateRef.current.wheelAccumulator > 0 ? "next" : "prev";
        triggerStep(direction);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const s = stateRef.current;
      s.isPointerDown = true;
      s.pointerStartX = event.clientX;
      s.pointerStartY = event.clientY;
      s.isHorizontalDrag = false;
      s.didTriggerDragStep = false;
      didDragRef.current = false;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const s = stateRef.current;
      if (!s.isPointerDown) return;

      const dx = event.clientX - s.pointerStartX;
      const dy = event.clientY - s.pointerStartY;

      if (!s.isHorizontalDrag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        s.isHorizontalDrag = true;
        didDragRef.current = true;
      }

      if (s.isHorizontalDrag && !s.didTriggerDragStep && Math.abs(dx) >= dragThresholdPx) {
        s.didTriggerDragStep = true;
        triggerStep(dx < 0 ? "next" : "prev");
      }
    };

    const handlePointerUp = () => {
      const s = stateRef.current;
      s.isPointerDown = false;
      s.isHorizontalDrag = false;
      // Reset drag flag on next tick so click handlers can inspect didDragRef synchronously
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        triggerStep("next");
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        triggerStep("prev");
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    el.addEventListener("keydown", handleKeyDown);

    return () => {
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      el.removeEventListener("keydown", handleKeyDown);
    };
  }, [cooldownMs, dragThresholdPx, isEnabled, wheelThresholdPx]);

  return { containerRef, didDragRef };
}