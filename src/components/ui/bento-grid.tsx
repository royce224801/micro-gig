"use client";

import { cn } from "@/lib/utils";
import { motion, Variants } from "framer-motion";
import React from "react";

interface BentoGridProps {
  className?: string;
  children: React.ReactNode;
}

export const BentoGrid = ({ className, children }: BentoGridProps) => {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[minmax(200px,auto)]",
        className
      )}
    >
      {children}
    </motion.div>
  );
};

interface BentoGridItemProps {
  className?: string;
  children: React.ReactNode;
  colSpan?: 1 | 2 | 3;
  rowSpan?: 1 | 2;
  glowOnHover?: boolean;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
}

export const BentoGridItem = ({
  className,
  children,
  colSpan = 1,
  rowSpan = 1,
  glowOnHover = false,
  header,
  icon,
  title,
  description,
}: BentoGridItemProps) => {
  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 30,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const colSpanClasses = {
    1: "",
    2: "md:col-span-2",
    3: "md:col-span-2 lg:col-span-3",
  };

  const rowSpanClasses = {
    1: "",
    2: "row-span-2",
  };

  return (
    <motion.div
      variants={itemVariants}
      whileHover={
        glowOnHover
          ? {
              boxShadow: "0 0 30px rgba(136, 189, 242, 0.2)",
              borderColor: "rgba(136, 189, 242, 0.4)",
              scale: 1.01,
            }
          : { scale: 1.01 }
      }
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 25,
      }}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-primary/15 backdrop-blur-xl border border-glass-border",
        "shadow-glass transition-all duration-300",
        "p-6 flex flex-col",
        colSpanClasses[colSpan],
        rowSpanClasses[rowSpan],
        className
      )}
    >
      {/* Background gradient decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      {header && <div className="mb-4">{header}</div>}
      
      {(icon || title || description) && (
        <div className="mb-4">
          {icon && (
            <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent mb-3">
              {icon}
            </div>
          )}
          {title && (
            <h3 className="text-lg font-semibold text-secondary mb-1">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm text-secondary/60">{description}</p>
          )}
        </div>
      )}
      
      <div className="relative z-10 flex-1">{children}</div>
    </motion.div>
  );
};
