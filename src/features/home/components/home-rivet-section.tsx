"use client";

import { useRef } from "react";
import {
  RIVET_ANGLE_RANGE_DEG,
  RIVET_CENTER_X_RATIO,
  RIVET_CENTER_Y_RATIO,
  RIVET_CLOSED_ANGLE_DEG,
  RIVET_LOWER_LEFT_HINGE,
  RIVET_LOWER_RIGHT_HINGE,
  RIVET_UPPER_LEFT_HINGE,
  RIVET_UPPER_RIGHT_HINGE,
  RIVET_VIEWBOX_HEIGHT,
  RIVET_VIEWBOX_WIDTH,
} from "@/constants/rivet-constants";
import { useRivetScrollProgress } from "@/hooks/use-rivet-scroll-progress";

export function HomeRivetSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const rivetContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollProgress = useRivetScrollProgress(sectionRef, rivetContainerRef);

  const currentAngleDeg =
    RIVET_CLOSED_ANGLE_DEG + scrollProgress * RIVET_ANGLE_RANGE_DEG;
  const rotationOffsetDeg = currentAngleDeg - RIVET_CLOSED_ANGLE_DEG;

  const sectionElement = sectionRef.current;
  const rivetElement = rivetContainerRef.current;

  let originXPercent = 50;
  let originYPercent = 20;
  let maxRadiusPx = 1600;

  if (sectionElement && rivetElement) {
    const sectionRect = sectionElement.getBoundingClientRect();
    const rivetRect = rivetElement.getBoundingClientRect();

    const rivetCenterX =
      rivetRect.left -
      sectionRect.left +
      rivetRect.width * RIVET_CENTER_X_RATIO;
    const rivetCenterY =
      rivetRect.top -
      sectionRect.top +
      rivetRect.height * RIVET_CENTER_Y_RATIO;

    if (sectionRect.width > 0 && sectionRect.height > 0) {
      originXPercent = (rivetCenterX / sectionRect.width) * 100;
      originYPercent = (rivetCenterY / sectionRect.height) * 100;

      const farX = Math.max(rivetCenterX, sectionRect.width - rivetCenterX);
      const farY = Math.max(rivetCenterY, sectionRect.height - rivetCenterY);
      maxRadiusPx = Math.hypot(farX, farY);
    }
  }

  const currentRadiusPx = scrollProgress * maxRadiusPx;

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive Rivet Showcase"
      className="relative h-[150vh] w-full overflow-hidden border-b border-border bg-canvas"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-surface-elevated"
        style={{
          clipPath: `circle(${currentRadiusPx}px at ${originXPercent}% ${originYPercent}%)`,
        }}
      />

      <div className="relative z-10 flex h-full w-full flex-col items-center pt-[28vh]">
        <div
          ref={rivetContainerRef}
          className="w-full max-w-64 sm:max-w-72 md:max-w-80"
        >
          <svg
            viewBox={`0 0 ${RIVET_VIEWBOX_WIDTH} ${RIVET_VIEWBOX_HEIGHT}`}
            className="block h-auto w-full bg-transparent text-ink"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="292"
              y="54"
              width="16"
              height="10"
              rx="3"
              fill="currentColor"
            />

            <path
              d="M 285 90 Q 285 62 300 62 Q 315 62 315 90 Z"
              fill="currentColor"
            />

            <rect x="285" y="86" width="30" height="368" fill="currentColor" />

            <path
              d="M 285 434 Q 285 452 255 454 L 345 454 Q 315 452 315 434 Z"
              fill="currentColor"
            />

            <path
              d="M 164 468
                 C 164 454, 224 450, 300 450
                 C 376 450, 436 454, 436 468
                 L 434 476
                 L 166 476 Z"
              fill="currentColor"
            />

            <g
              transform={`translate(${RIVET_UPPER_LEFT_HINGE.x}, ${RIVET_UPPER_LEFT_HINGE.y}) rotate(${rotationOffsetDeg})`}
            >
              <path
                d="M 0 0
                   L -13 6
                   L -21 56
                   L -18 104
                   L -9 104
                   L -9 62
                   L -2 24 Z"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>

            <g
              transform={`translate(${RIVET_UPPER_RIGHT_HINGE.x}, ${RIVET_UPPER_RIGHT_HINGE.y}) rotate(${-rotationOffsetDeg})`}
            >
              <path
                d="M 0 0
                   L 13 6
                   L 21 56
                   L 18 104
                   L 9 104
                   L 9 62
                   L 2 24 Z"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>

            <g
              transform={`translate(${RIVET_LOWER_LEFT_HINGE.x}, ${RIVET_LOWER_LEFT_HINGE.y}) rotate(${rotationOffsetDeg})`}
            >
              <path
                d="M 0 0
                   L -14 7
                   L -22 62
                   L -19 116
                   L -10 116
                   L -10 68
                   L -2 26 Z"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>

            <g
              transform={`translate(${RIVET_LOWER_RIGHT_HINGE.x}, ${RIVET_LOWER_RIGHT_HINGE.y}) rotate(${-rotationOffsetDeg})`}
            >
              <path
                d="M 0 0
                   L 14 7
                   L 22 62
                   L 19 116
                   L 10 116
                   L 10 68
                   L 2 26 Z"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}