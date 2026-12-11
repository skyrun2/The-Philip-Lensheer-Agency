import { AGENCY_NAME } from "@/constants/app-constants";
import { cn } from "@/utils/cn";

interface AgencyLogoProps {
  isWordmarkVisible?: boolean;
  className?: string;
}

export function AgencyLogo({
  isWordmarkVisible = true,
  className,
}: AgencyLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3 text-ink", className)}>
      <svg
        width="44"
        height="24"
        viewBox="0 0 88 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M20 8L6 24L20 40"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <circle
          cx="44"
          cy="24"
          r="15"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        <path
          d="M68 8L82 24L68 40"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      {isWordmarkVisible && (
        <span className="text-sm font-medium tracking-tight">
          {AGENCY_NAME}
        </span>
      )}
    </span>
  );
}