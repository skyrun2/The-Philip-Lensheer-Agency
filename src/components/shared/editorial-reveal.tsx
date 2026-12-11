"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface EditorialRevealProps {
  children: ReactNode;
  delaySeconds?: number;
  className?: string;
}

export function EditorialReveal({
  children,
  delaySeconds = 0,
  className,
}: EditorialRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.65,
        delay: delaySeconds,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}