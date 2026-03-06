"use client";

import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";
import React from "react";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  glowOnHover?: boolean;
  variant?: "default" | "highlight" | "subtle";
}

export const GlassCard = ({
  children,
  className,
  glowOnHover = false,
  variant = "default",
  ...props
}: GlassCardProps) => {
  const variants = {
    default: "bg-primary/15 border-glass-border",
    highlight: "bg-primary/20 border-accent/30",
    subtle: "bg-primary/10 border-glass-border/50",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
      }}
      whileHover={
        glowOnHover
          ? {
              boxShadow: "0 0 30px rgba(136, 189, 242, 0.3)",
              borderColor: "rgba(136, 189, 242, 0.5)",
            }
          : undefined
      }
      className={cn(
        "backdrop-blur-xl border rounded-2xl shadow-glass transition-all duration-300",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Glass Panel variant for larger sections
export const GlassPanel = ({
  children,
  className,
  ...props
}: GlassCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
      }}
      className={cn(
        "bg-primary/15 backdrop-blur-2xl border border-glass-border rounded-3xl shadow-glass p-6",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};
