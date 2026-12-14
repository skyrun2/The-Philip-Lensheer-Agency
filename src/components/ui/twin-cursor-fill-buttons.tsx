"use client";

import { useCallback, useState, type ReactNode } from "react";
import {
  CursorFillButton,
  type CursorFillActionButtonProps,
  type CursorFillLinkProps,
} from "@/components/ui/cursor-fill-button";
import { cn } from "@/utils/cn";

type CursorFillConfigOmittedKeys =
  | "children"
  | "controlledFillRatio"
  | "onHoverProgressChange"
  | "onFillRatioChange";

export type TwinCursorButtonItemProps = (
  | Omit<CursorFillLinkProps, CursorFillConfigOmittedKeys>
  | Omit<CursorFillActionButtonProps, CursorFillConfigOmittedKeys>
) & {
  label: ReactNode;
};

export interface TwinCursorFillButtonsProps {
  leftButton: TwinCursorButtonItemProps;
  rightButton: TwinCursorButtonItemProps;
  renderLeftWrapper?: (button: ReactNode) => ReactNode;
  renderRightWrapper?: (button: ReactNode) => ReactNode;
  className?: string;
  shouldStopPropagation?: boolean;
}

export function TwinCursorFillButtons({
  leftButton,
  rightButton,
  renderLeftWrapper,
  renderRightWrapper,
  className,
  shouldStopPropagation = false,
}: TwinCursorFillButtonsProps) {
  const [leftControlledRatio, setLeftControlledRatio] = useState<number | null>(
    null,
  );

  const handleLeftHoverProgressChange = useCallback(
    (_progress: number | null, isHovered: boolean) => {
      if (isHovered) {
        setLeftControlledRatio(null);
      }
    },
    [],
  );

  const handleRightHoverProgressChange = useCallback(
    (progress: number | null, isHovered: boolean) => {
      if (isHovered && progress !== null) {
        setLeftControlledRatio(progress);
      } else {
        setLeftControlledRatio(null);
      }
    },
    [],
  );

  const {
    label: leftLabel,
    defaultBgClassName: leftDefaultBgClassName = "bg-ink",
    hoverBgClassName: leftHoverBgClassName = "bg-canvas",
    defaultTextClassName: leftDefaultTextClassName = "text-canvas",
    hoverTextClassName: leftHoverTextClassName = "text-ink",
    className: leftClassName,
    ...leftRestProps
  } = leftButton;

  const {
    label: rightLabel,
    hasArrow: rightHasArrow = false,
    defaultBgClassName: rightDefaultBgClassName = "bg-canvas",
    hoverBgClassName: rightHoverBgClassName = "bg-ink",
    defaultTextClassName: rightDefaultTextClassName = "text-ink",
    hoverTextClassName: rightHoverTextClassName = "text-canvas",
    className: rightClassName,
    ...rightRestProps
  } = rightButton;

  const sharedButtonClassName =
    "border border-border-strong px-6 py-3 text-sm";

  const leftElement =
    "href" in leftRestProps && typeof leftRestProps.href === "string" ? (
      <CursorFillButton
        {...(leftRestProps as Omit<CursorFillLinkProps, "children">)}
        defaultBgClassName={leftDefaultBgClassName}
        hoverBgClassName={leftHoverBgClassName}
        defaultTextClassName={leftDefaultTextClassName}
        hoverTextClassName={leftHoverTextClassName}
        controlledFillRatio={leftControlledRatio}
        onHoverProgressChange={handleLeftHoverProgressChange}
        className={cn(sharedButtonClassName, leftClassName)}
      >
        {leftLabel}
      </CursorFillButton>
    ) : (
      <CursorFillButton
        {...(leftRestProps as Omit<CursorFillActionButtonProps, "children">)}
        defaultBgClassName={leftDefaultBgClassName}
        hoverBgClassName={leftHoverBgClassName}
        defaultTextClassName={leftDefaultTextClassName}
        hoverTextClassName={leftHoverTextClassName}
        controlledFillRatio={leftControlledRatio}
        onHoverProgressChange={handleLeftHoverProgressChange}
        className={cn(sharedButtonClassName, leftClassName)}
      >
        {leftLabel}
      </CursorFillButton>
    );

  const rightElement =
    "href" in rightRestProps && typeof rightRestProps.href === "string" ? (
      <CursorFillButton
        {...(rightRestProps as Omit<CursorFillLinkProps, "children">)}
        hasArrow={rightHasArrow}
        defaultBgClassName={rightDefaultBgClassName}
        hoverBgClassName={rightHoverBgClassName}
        defaultTextClassName={rightDefaultTextClassName}
        hoverTextClassName={rightHoverTextClassName}
        onHoverProgressChange={handleRightHoverProgressChange}
        className={cn(sharedButtonClassName, rightClassName)}
      >
        {rightLabel}
      </CursorFillButton>
    ) : (
      <CursorFillButton
        {...(rightRestProps as Omit<CursorFillActionButtonProps, "children">)}
        hasArrow={rightHasArrow}
        defaultBgClassName={rightDefaultBgClassName}
        hoverBgClassName={rightHoverBgClassName}
        defaultTextClassName={rightDefaultTextClassName}
        hoverTextClassName={rightHoverTextClassName}
        onHoverProgressChange={handleRightHoverProgressChange}
        className={cn(sharedButtonClassName, rightClassName)}
      >
        {rightLabel}
      </CursorFillButton>
    );

  return (
    <div
      onClick={
        shouldStopPropagation ? (event) => event.stopPropagation() : undefined
      }
      className={cn("flex flex-wrap items-center gap-4", className)}
    >
      {renderLeftWrapper ? renderLeftWrapper(leftElement) : leftElement}
      {renderRightWrapper ? renderRightWrapper(rightElement) : rightElement}
    </div>
  );
}