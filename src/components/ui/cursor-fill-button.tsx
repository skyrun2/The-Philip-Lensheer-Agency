"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { cn } from "@/utils/cn";

interface CursorFillButtonBaseProps {
  children: ReactNode;
  defaultBgColor?: string;
  hoverBgColor?: string;
  defaultTextColor?: string;
  hoverTextColor?: string;
  defaultBgClassName?: string;
  hoverBgClassName?: string;
  defaultTextClassName?: string;
  hoverTextClassName?: string;
  controlledFillRatio?: number | null;
  onHoverProgressChange?: (progress: number | null, isHovered: boolean) => void;
  onFillRatioChange?: (ratio: number) => void;
  hasArrow?: boolean;
  className?: string;
}

export type CursorFillLinkProps = CursorFillButtonBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CursorFillButtonBaseProps> & {
    href: string;
  };

export type CursorFillActionButtonProps = CursorFillButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CursorFillButtonBaseProps> & {
    href?: undefined;
  };

export type CursorFillButtonProps =
  | CursorFillLinkProps
  | CursorFillActionButtonProps;

export function CursorFillButton(props: CursorFillButtonProps) {
  const {
    children,
    defaultBgColor,
    hoverBgColor,
    defaultTextColor,
    hoverTextColor,
    defaultBgClassName = "bg-ink",
    hoverBgClassName = "bg-ink-secondary",
    defaultTextClassName = "text-canvas",
    hoverTextClassName,
    controlledFillRatio = null,
    onHoverProgressChange,
    onFillRatioChange,
    hasArrow = true,
    className,
    ...restProps
  } = props;

  const containerRef = useRef<HTMLElement | null>(null);
  const [buttonWidth, setButtonWidth] = useState(0);
  const [fillWidth, setFillWidth] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateWidth = () => {
      setButtonWidth(element.getBoundingClientRect().width);
    };

    updateWidth();

    const observer = new ResizeObserver(() => {
      updateWidth();
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const updateFillFromClientX = useCallback(
    (clientX: number) => {
      const element = containerRef.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const width = rect.width;
      const clampedX = Math.max(0, Math.min(clientX - rect.left, width));
      setButtonWidth(width);
      setFillWidth(clampedX);
      onHoverProgressChange?.(width > 0 ? clampedX / width : 0, true);
    },
    [onHoverProgressChange],
  );

  const handleMouseEnter = (clientX: number) => {
    setIsHovered(true);
    updateFillFromClientX(clientX);
  };

  const handleMouseMove = (clientX: number) => {
    if (!isHovered) setIsHovered(true);
    updateFillFromClientX(clientX);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setFillWidth(0);
    onHoverProgressChange?.(null, false);
  };

  const handleFocus = () => {
    const width = containerRef.current?.getBoundingClientRect().width ?? 0;
    setButtonWidth(width);
    setIsHovered(true);
    setFillWidth(width);
    onHoverProgressChange?.(1, true);
  };

  const handleBlur = () => {
    setIsHovered(false);
    setFillWidth(0);
    onHoverProgressChange?.(null, false);
  };

  const hasControlledRatio =
    typeof controlledFillRatio === "number" && !Number.isNaN(controlledFillRatio);
  const clampedControlledRatio = hasControlledRatio
    ? Math.max(0, Math.min(controlledFillRatio, 1))
    : 0;

  const targetFillWidth = hasControlledRatio
    ? clampedControlledRatio * buttonWidth
    : isHovered
      ? fillWidth
      : 0;

  const isActivelyFilling = hasControlledRatio || isHovered;

  const rootStyle: CSSProperties = {
    ...(defaultBgColor ? { backgroundColor: defaultBgColor } : {}),
    ...(defaultTextColor ? { color: defaultTextColor } : {}),
  };

  const fillStyle: CSSProperties | undefined = hoverBgColor
    ? { backgroundColor: hoverBgColor }
    : undefined;

  const resolvedHoverTextClassName =
    hoverTextClassName ?? defaultTextClassName;
  const resolvedHoverTextColor = hoverTextColor ?? defaultTextColor;

  const sharedClasses = cn(
    "group relative inline-flex cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-xs font-medium tracking-tight transition-colors duration-200",
    !defaultBgColor && defaultBgClassName,
    !defaultTextColor && defaultTextClassName,
    className,
  );

  const renderLabelPair = (textClass?: string, textColor?: string) => (
    <span
      style={textColor ? { color: textColor } : undefined}
      className={cn("inline-flex items-center gap-2 whitespace-nowrap", textClass)}
    >
      <span className="inline-flex items-center gap-2">{children}</span>
      {hasArrow && (
        <span
          aria-hidden="true"
          className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
        >
          →
        </span>
      )}
    </span>
  );

  const innerContent = (
    <>
      <span className="relative z-10 inline-flex items-center gap-2">
        {renderLabelPair()}
      </span>

      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{ width: targetFillWidth }}
        transition={
          isActivelyFilling
            ? { type: "spring", stiffness: 260, damping: 30, mass: 0.65 }
            : { duration: 0.95, ease: [0.22, 0.61, 0.36, 1] }
        }
        onUpdate={(latest) => {
          if (!onFillRatioChange) return;
          const numericWidth =
            typeof latest.width === "number"
              ? latest.width
              : Number.parseFloat(String(latest.width)) || 0;
          onFillRatioChange(
            buttonWidth > 0
              ? Math.max(0, Math.min(numericWidth / buttonWidth, 1))
              : 0,
          );
        }}
        style={fillStyle}
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-20 overflow-hidden will-change-[width]",
          !hoverBgColor && hoverBgClassName,
        )}
      >
        <span
          style={{ width: buttonWidth > 0 ? `${buttonWidth}px` : "100%" }}
          className="flex h-full items-center justify-center"
        >
          {renderLabelPair(resolvedHoverTextClassName, resolvedHoverTextColor)}
        </span>
      </motion.span>
    </>
  );

  if (typeof props.href === "string") {
    const {
      href,
      onMouseEnter,
      onMouseMove,
      onMouseLeave,
      onFocus,
      onBlur,
      style,
      ...anchorProps
    } = restProps as Omit<CursorFillLinkProps, keyof CursorFillButtonBaseProps>;

    return (
      <Link
        ref={(node) => {
          containerRef.current = node;
        }}
        href={href}
        onMouseEnter={(event) => {
          handleMouseEnter(event.clientX);
          onMouseEnter?.(event);
        }}
        onMouseMove={(event) => {
          handleMouseMove(event.clientX);
          onMouseMove?.(event);
        }}
        onMouseLeave={(event) => {
          handleMouseLeave();
          onMouseLeave?.(event);
        }}
        onFocus={(event) => {
          handleFocus();
          onFocus?.(event);
        }}
        onBlur={(event) => {
          handleBlur();
          onBlur?.(event);
        }}
        style={{ ...rootStyle, ...style }}
        className={sharedClasses}
        {...anchorProps}
      >
        {innerContent}
      </Link>
    );
  }

  const {
    type = "button",
    onMouseEnter,
    onMouseMove,
    onMouseLeave,
    onFocus,
    onBlur,
    style,
    ...buttonProps
  } = restProps as Omit<
    CursorFillActionButtonProps,
    keyof CursorFillButtonBaseProps
  >;

  return (
    <button
      ref={(node) => {
        containerRef.current = node;
      }}
      type={type}
      onMouseEnter={(event) => {
        handleMouseEnter(event.clientX);
        onMouseEnter?.(event);
      }}
      onMouseMove={(event) => {
        handleMouseMove(event.clientX);
        onMouseMove?.(event);
      }}
      onMouseLeave={(event) => {
        handleMouseLeave();
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        handleFocus();
        onFocus?.(event);
      }}
      onBlur={(event) => {
        handleBlur();
        onBlur?.(event);
      }}
      style={{ ...rootStyle, ...style }}
      className={sharedClasses}
      {...buttonProps}
    >
      {innerContent}
    </button>
  );
}