"use client";

import { useEffect, useRef } from "react";
import {
  LOADING_SCREEN_DECELERATION_MS,
  LOGO_ORBIT_CALIBRATION_CYCLES,
  LOGO_ORBIT_CALIBRATION_MAX_AMPLITUDE_DEG,
  LOGO_ORBIT_CALIBRATION_MIN_AMPLITUDE_DEG,
  LOGO_ORBIT_CALIBRATION_PERIOD_MS,
  LOGO_ORBIT_LEFT_BRACKET_SPRING,
  LOGO_ORBIT_MAX_RADIAL_OFFSET,
  LOGO_ORBIT_MAX_VELOCITY_DEG_PER_MS,
  LOGO_ORBIT_REST_STEP_DEG,
  LOGO_ORBIT_RIGHT_BRACKET_SPRING,
  LOGO_ORBIT_SETTLE_ANGLE_EPSILON_DEG,
  LOGO_ORBIT_SETTLE_VELOCITY_EPSILON_DEG_PER_SEC,
  LOGO_ORBIT_SPIN_UP_MS,
  LOGO_ORBIT_WOBBLE_FADE_PER_FRAME,
} from "@/constants/loading-screen-constants";

type OrbitPhase =
  | "calibrating"
  | "spinning"
  | "decelerating"
  | "settling"
  | "settled";

interface BracketBody {
  angleDeg: number;
  velocityDegPerSec: number;
}

interface UseBracketOrbitOptions {
  isLoadComplete: boolean;
  onSettle?: () => void;
}

const CALIBRATION_TOTAL_MS =
  LOGO_ORBIT_CALIBRATION_PERIOD_MS * LOGO_ORBIT_CALIBRATION_CYCLES;
const BRACKET_SPRINGS = [
  LOGO_ORBIT_LEFT_BRACKET_SPRING,
  LOGO_ORBIT_RIGHT_BRACKET_SPRING,
] as const;
const MAX_VELOCITY_DEG_PER_SEC = LOGO_ORBIT_MAX_VELOCITY_DEG_PER_MS * 1000;

function smoothStep(progress: number): number {
  return progress * progress * (3 - 2 * progress);
}

/**
 * An invisible driver traces the orbit path (calibrate -> spin up -> decelerate
 * to a rest angle). Each bracket is a separate spring body chasing that path,
 * so the two trail, drift apart under acceleration, get flung outward at speed
 * and overshoot slightly before settling. Transforms are written directly in
 * rAF, so the animation never re-renders React.
 */
export function useBracketOrbit({
  isLoadComplete,
  onSettle,
}: UseBracketOrbitOptions) {
  const leftBracketRef = useRef<SVGPathElement | null>(null);
  const rightBracketRef = useRef<SVGPathElement | null>(null);
  const isLoadCompleteRef = useRef(isLoadComplete);
  const onSettleRef = useRef(onSettle);

  useEffect(() => {
    isLoadCompleteRef.current = isLoadComplete;
  }, [isLoadComplete]);

  useEffect(() => {
    onSettleRef.current = onSettle;
  }, [onSettle]);

  useEffect(() => {
    const isReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const bracketRefs = [leftBracketRef, rightBracketRef];
    const bodies: BracketBody[] = [
      { angleDeg: 0, velocityDegPerSec: 0 },
      { angleDeg: 0, velocityDegPerSec: 0 },
    ];

    let rafId = 0;
    let phase: OrbitPhase = "calibrating";
    let phaseStartMs = performance.now();
    let lastFrameMs = phaseStartMs;
    let driverAngleDeg = 0;
    let driverVelocityDegPerMs = 0;
    let spinStartVelocityDegPerMs = 0;
    let decelStartAngleDeg = 0;
    let decelDistanceDeg = 0;
    let decelDurationMs = 0;
    let wobbleWeight = 1;

    const settle = () => {
      phase = "settled";
      onSettleRef.current?.();
    };

    const updateDriver = (nowMs: number, deltaMs: number) => {
      if (phase === "calibrating") {
        const elapsedMs = nowMs - phaseStartMs;
        if (elapsedMs >= CALIBRATION_TOTAL_MS) {
          phase = "spinning";
          phaseStartMs = nowMs;
          driverAngleDeg = 0;
          spinStartVelocityDegPerMs =
            (2 * Math.PI * LOGO_ORBIT_CALIBRATION_MAX_AMPLITUDE_DEG) /
            LOGO_ORBIT_CALIBRATION_PERIOD_MS;
          driverVelocityDegPerMs = spinStartVelocityDegPerMs;
        } else {
          const envelope = smoothStep(elapsedMs / CALIBRATION_TOTAL_MS);
          const amplitudeDeg =
            LOGO_ORBIT_CALIBRATION_MIN_AMPLITUDE_DEG +
            (LOGO_ORBIT_CALIBRATION_MAX_AMPLITUDE_DEG -
              LOGO_ORBIT_CALIBRATION_MIN_AMPLITUDE_DEG) *
              envelope;
          driverAngleDeg =
            amplitudeDeg *
            Math.sin(
              (2 * Math.PI * elapsedMs) / LOGO_ORBIT_CALIBRATION_PERIOD_MS,
            );
        }
      }

      if (phase === "spinning") {
        const rampProgress = Math.min(
          1,
          (nowMs - phaseStartMs) / LOGO_ORBIT_SPIN_UP_MS,
        );
        driverVelocityDegPerMs =
          spinStartVelocityDegPerMs +
          (LOGO_ORBIT_MAX_VELOCITY_DEG_PER_MS - spinStartVelocityDegPerMs) *
            smoothStep(rampProgress);
        driverAngleDeg += driverVelocityDegPerMs * deltaMs;

        if (isLoadCompleteRef.current) {
          const minDistanceDeg =
            (driverVelocityDegPerMs * LOADING_SCREEN_DECELERATION_MS) / 2;
          const restAngleDeg =
            Math.ceil(
              (driverAngleDeg + minDistanceDeg) / LOGO_ORBIT_REST_STEP_DEG,
            ) * LOGO_ORBIT_REST_STEP_DEG;
          decelStartAngleDeg = driverAngleDeg;
          decelDistanceDeg = restAngleDeg - driverAngleDeg;
          decelDurationMs = (2 * decelDistanceDeg) / driverVelocityDegPerMs;
          phase = "decelerating";
          phaseStartMs = nowMs;
        }
      }

      if (phase === "decelerating") {
        const progress = Math.min(1, (nowMs - phaseStartMs) / decelDurationMs);
        driverAngleDeg =
          decelStartAngleDeg + decelDistanceDeg * (1 - (1 - progress) ** 2);
        if (progress >= 1) {
          phase = "settling";
        }
      }

      if (phase !== "calibrating") {
        wobbleWeight *= LOGO_ORBIT_WOBBLE_FADE_PER_FRAME;
      }
    };

    const updateBrackets = (nowMs: number, deltaSec: number): boolean => {
      let isEveryBracketAtRest = true;

      bodies.forEach((body, index) => {
        const spring = BRACKET_SPRINGS[index];
        const wobbleDeg =
          wobbleWeight *
          spring.wobbleAmplitudeDeg *
          Math.sin((2 * Math.PI * nowMs) / spring.wobblePeriodMs);
        const targetDeg = driverAngleDeg + wobbleDeg;

        const accelerationDegPerSec2 =
          spring.stiffness * (targetDeg - body.angleDeg) -
          spring.damping * body.velocityDegPerSec;
        body.velocityDegPerSec += accelerationDegPerSec2 * deltaSec;
        body.angleDeg += body.velocityDegPerSec * deltaSec;

        if (
          Math.abs(targetDeg - body.angleDeg) >
            LOGO_ORBIT_SETTLE_ANGLE_EPSILON_DEG ||
          Math.abs(body.velocityDegPerSec) >
            LOGO_ORBIT_SETTLE_VELOCITY_EPSILON_DEG_PER_SEC
        ) {
          isEveryBracketAtRest = false;
        }

        const speedRatio = Math.min(
          1,
          Math.abs(body.velocityDegPerSec) / MAX_VELOCITY_DEG_PER_SEC,
        );
        const radialOffset =
          spring.outwardSign *
          LOGO_ORBIT_MAX_RADIAL_OFFSET *
          speedRatio *
          speedRatio;

        const bracketElement = bracketRefs[index].current;
        if (bracketElement) {
          bracketElement.style.transform = `rotate(${body.angleDeg.toFixed(2)}deg) translateX(${radialOffset.toFixed(2)}px)`;
        }
      });

      return isEveryBracketAtRest;
    };

    const snapBracketsToRest = () => {
      bodies.forEach((body, index) => {
        body.angleDeg = driverAngleDeg;
        body.velocityDegPerSec = 0;
        const bracketElement = bracketRefs[index].current;
        if (bracketElement) {
          bracketElement.style.transform = `rotate(${driverAngleDeg.toFixed(2)}deg) translateX(0px)`;
        }
      });
    };

    const tick = (nowMs: number) => {
      const deltaMs = Math.min(32, nowMs - lastFrameMs);
      lastFrameMs = nowMs;

      if (isReducedMotion) {
        if (isLoadCompleteRef.current) {
          settle();
          return;
        }
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      updateDriver(nowMs, deltaMs);
      const isEveryBracketAtRest = updateBrackets(nowMs, deltaMs / 1000);

      if (phase === "settling" && isEveryBracketAtRest) {
        snapBracketsToRest();
        settle();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return { leftBracketRef, rightBracketRef };
}