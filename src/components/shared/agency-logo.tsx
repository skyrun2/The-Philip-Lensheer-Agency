import { AGENCY_NAME, AGENCY_SHORT_NAME } from "@/constants/app-constants";
import { cn } from "@/utils/cn";

interface AgencyLogoProps {
  isWordmarkVisible?: boolean;
  isResponsive?: boolean;
  className?: string;
}

export function AgencyLogo({
  isWordmarkVisible = true,
  isResponsive = false,
  className,
}: AgencyLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3 text-ink", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" className="fill-ink" />
        <g
          className="fill-canvas"
          fontFamily="var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif"
          fontSize="18.5"
          fontWeight="500"
          textAnchor="middle"
        >
          <text x="20.5" y="26">
            T
          </text>
          <text x="43.5" y="26">
            P
          </text>
          <text x="20.5" y="50">
            L
          </text>
          <text x="43.5" y="50">
            A
          </text>
        </g>
      </svg>

      {isWordmarkVisible &&
        (isResponsive ? (
          <>
            <span className="hidden text-sm font-medium tracking-tight md:inline lg:hidden">
              {AGENCY_SHORT_NAME}
            </span>
            <span className="hidden text-sm font-medium tracking-tight lg:inline">
              {AGENCY_NAME}
            </span>
          </>
        ) : (
          <span className="text-sm font-medium tracking-tight">
            {AGENCY_NAME}
          </span>
        ))}
    </span>
  );
}