import type { InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={cn(
        "w-full border-b border-border bg-transparent py-3 text-base text-ink placeholder:text-ink-muted focus:border-border-strong focus:outline-none transition-colors",
        className,
      )}
      {...props}
    />
  );
}