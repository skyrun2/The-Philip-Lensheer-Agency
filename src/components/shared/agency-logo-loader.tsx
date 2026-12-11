"use client";

import { useBracketOrbit } from "@/hooks/use-bracket-orbit";
import { cn } from "@/utils/cn";

interface AgencyLogoLoaderProps {
  isLoadComplete: boolean;
  onSettle?: () => void;
  className?: string;
}

export function AgencyLogoLoader({
  isLoadComplete,
  onSettle,
  className,
}: AgencyLogoLoaderProps) {
  const { leftBracketRef, rightBracketRef } = useBracketOrbit({
    isLoadComplete,
    onSettle,
  });

  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      overflow="visible"
      className={cn("h-24 w-24 text-ink sm:h-28 sm:w-28", className)}
    >
      <circle
        cx="44"
        cy="44"
        r="15"
        stroke="currentColor"
        strokeWidth="3.5"
      />
      <path
        ref={leftBracketRef}
        d="M20 28L6 44L20 60"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
        style={{ transformBox: "view-box", transformOrigin: "44px 44px" }}
      />
      <path
        ref={rightBracketRef}
        d="M68 28L82 44L68 60"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
        style={{ transformBox: "view-box", transformOrigin: "44px 44px" }}
      />
    </svg>
  );
}