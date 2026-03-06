"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface SkeletonProps {
  className?: string;
  variant?: "text" | "circular" | "rectangular" | "card";
  width?: string | number;
  height?: string | number;
}

export const Skeleton = ({
  className,
  variant = "rectangular",
  width,
  height,
}: SkeletonProps) => {
  const variants = {
    text: "h-4 rounded",
    circular: "rounded-full",
    rectangular: "rounded-lg",
    card: "rounded-2xl",
  };

  return (
    <motion.div
      initial={{ opacity: 0.5 }}
      animate={{ opacity: [0.5, 0.8, 0.5] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={cn(
        "bg-primary/30",
        variants[variant],
        className
      )}
      style={{
        width: width,
        height: height,
      }}
    />
  );
};

// Pre-built skeleton layouts
export const CardSkeleton = ({ className }: { className?: string }) => (
  <div className={cn("glass-card p-6 space-y-4", className)}>
    <div className="flex items-center gap-4">
      <Skeleton variant="circular" width={48} height={48} />
      <div className="space-y-2 flex-1">
        <Skeleton variant="text" className="w-3/4" />
        <Skeleton variant="text" className="w-1/2" />
      </div>
    </div>
    <Skeleton variant="rectangular" height={80} className="w-full" />
    <div className="flex gap-2">
      <Skeleton variant="rectangular" width={80} height={32} className="rounded-full" />
      <Skeleton variant="rectangular" width={80} height={32} className="rounded-full" />
    </div>
  </div>
);

export const TableRowSkeleton = () => (
  <div className="flex items-center gap-4 p-4 border-b border-glass-border">
    <Skeleton variant="circular" width={40} height={40} />
    <Skeleton variant="text" className="flex-1" />
    <Skeleton variant="text" width={80} />
    <Skeleton variant="rectangular" width={100} height={36} />
  </div>
);

export const LeaderboardSkeleton = () => (
  <div className="space-y-3">
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} className="flex items-center gap-4 p-3">
        <Skeleton variant="rectangular" width={32} height={32} className="rounded-lg" />
        <Skeleton variant="circular" width={40} height={40} />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-2/3" />
          <Skeleton variant="text" className="w-1/3" />
        </div>
        <Skeleton variant="text" width={60} />
      </div>
    ))}
  </div>
);

export const ProfileSkeleton = () => (
  <div className="glass-panel p-8">
    <div className="flex items-start gap-6">
      <Skeleton variant="circular" width={96} height={96} />
      <div className="flex-1 space-y-3">
        <Skeleton variant="text" className="w-1/3 h-6" />
        <Skeleton variant="text" className="w-1/2" />
        <Skeleton variant="text" className="w-2/3" />
      </div>
    </div>
    <div className="mt-6 grid grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="text-center space-y-2">
          <Skeleton variant="text" className="w-1/2 mx-auto h-8" />
          <Skeleton variant="text" className="w-2/3 mx-auto" />
        </div>
      ))}
    </div>
  </div>
);
