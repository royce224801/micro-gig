"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface RadialProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showValue?: boolean;
  label?: string;
}

export const RadialProgress = ({
  value,
  size = 120,
  strokeWidth = 8,
  className,
  showValue = true,
  label,
}: RadialProgressProps) => {
  const [mounted, setMounted] = useState(false);
  const [displayValue, setDisplayValue] = useState(0);
  const clampedValue = Math.min(100, Math.max(0, value));

  useEffect(() => {
    setMounted(true);
    // Animate the display value
    const duration = 500;
    const start = displayValue;
    const end = clampedValue;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.round(start + (end - start) * progress);
      setDisplayValue(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [clampedValue]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  // Calculate stroke dashoffset based on value
  const strokeDashoffset = circumference - (clampedValue / 100) * circumference;

  const getColor = (val: number) => {
    if (val >= 80) return "#88BDF2"; // accent
    if (val >= 50) return "#BDDDFC"; // secondary
    return "#6A89A7"; // primary
  };

  if (!mounted) {
    return (
      <div
        className={cn("relative", className)}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(106, 137, 167, 0.2)"
            strokeWidth={strokeWidth}
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={cn("relative", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(106, 137, 167, 0.2)"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={getColor(clampedValue)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 15,
          }}
          style={{
            filter: clampedValue >= 80 ? "drop-shadow(0 0 8px rgba(136, 189, 242, 0.6))" : "none",
          }}
        />
      </svg>
      
      {showValue && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-2xl font-bold text-secondary"
            style={{ color: getColor(clampedValue) }}
          >
            {displayValue}%
          </motion.span>
          {label && (
            <span className="text-xs text-secondary/60 mt-1">{label}</span>
          )}
        </div>
      )}
    </div>
  );
};

// Linear progress bar variant
interface ProgressBarProps {
  value: number;
  className?: string;
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
}

export const ProgressBar = ({
  value,
  className,
  showValue = false,
  size = "md",
}: ProgressBarProps) => {
  const clampedValue = Math.min(100, Math.max(0, value));

  const sizes = {
    sm: "h-1",
    md: "h-2",
    lg: "h-3",
  };

  const getColor = (val: number) => {
    if (val >= 80) return "bg-accent";
    if (val >= 50) return "bg-secondary";
    return "bg-primary";
  };

  return (
    <div className={cn("w-full", className)}>
      {showValue && (
        <div className="flex justify-between mb-1">
          <span className="text-sm text-secondary/60">Progress</span>
          <span className="text-sm font-medium text-secondary">{clampedValue}%</span>
        </div>
      )}
      <div className={cn("w-full bg-primary/20 rounded-full overflow-hidden", sizes[size])}>
        <motion.div
          className={cn("h-full rounded-full", getColor(clampedValue))}
          initial={{ width: 0 }}
          animate={{ width: `${clampedValue}%` }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 15,
          }}
          style={{
            boxShadow: clampedValue >= 80 ? "0 0 10px rgba(136, 189, 242, 0.5)" : "none",
          }}
        />
      </div>
    </div>
  );
};
