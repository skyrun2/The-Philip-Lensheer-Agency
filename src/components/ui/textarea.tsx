import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        "w-full border-b border-border bg-transparent py-3 text-base text-ink placeholder:text-ink-muted focus:border-border-strong focus:outline-none transition-colors resize-y",
        className,
      )}
      {...props}
    />
  );
}