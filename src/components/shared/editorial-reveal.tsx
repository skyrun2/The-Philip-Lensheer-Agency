"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface EditorialRevealProps {
  children: ReactNode;
  delaySeconds?: number;
  direction?: "up" | "left" | "right";
  distancePx?: number;
  className?: string;
}

export function EditorialReveal({
  children,
  delaySeconds = 0,
  direction = "up",
  distancePx = 22,
  className,
}: EditorialRevealProps) {
  const initialOffset =
    direction === "left"
      ? { x: -distancePx, y: 0 }
      : direction === "right"
        ? { x: distancePx, y: 0 }
        : { x: 0, y: distancePx };

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.72,
        delay: delaySeconds,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}