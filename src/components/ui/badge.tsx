"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { X } from "lucide-react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info";
  size?: "sm" | "md";
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
}

export const Badge = ({
  children,
  variant = "default",
  size = "md",
  removable = false,
  onRemove,
  className,
}: BadgeProps) => {
  const variants = {
    default: "bg-primary/30 text-secondary border-glass-border",
    success: "bg-green-500/20 text-green-300 border-green-500/30",
    warning: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    error: "bg-red-500/20 text-red-300 border-red-500/30",
    info: "bg-accent/20 text-accent border-accent/30",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
  };

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
      {removable && (
        <button
          onClick={onRemove}
          className="hover:bg-white/10 rounded-full p-0.5 transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </motion.span>
  );
};

// Status indicator badge
interface StatusBadgeProps {
  status: "pending" | "active" | "completed" | "cancelled" | "under_review";
  className?: string;
}

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const statusConfig = {
    pending: { label: "Pending", variant: "warning" as const },
    active: { label: "Active", variant: "info" as const },
    completed: { label: "Completed", variant: "success" as const },
    cancelled: { label: "Cancelled", variant: "error" as const },
    under_review: { label: "Under Review", variant: "warning" as const },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={className}>
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          config.variant === "success" && "bg-green-400",
          config.variant === "warning" && "bg-yellow-400",
          config.variant === "error" && "bg-red-400",
          config.variant === "info" && "bg-accent"
        )}
      />
      {config.label}
    </Badge>
  );
};

// Match score badge
interface MatchBadgeProps {
  score: number;
  className?: string;
}

export const MatchBadge = ({ score, className }: MatchBadgeProps) => {
  const getVariant = (s: number) => {
    if (s >= 80) return "info";
    if (s >= 60) return "success";
    if (s >= 40) return "warning";
    return "default";
  };

  return (
    <motion.span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold",
        score >= 80 && "bg-accent/30 text-accent border border-accent/50 shadow-glow",
        score >= 60 && score < 80 && "bg-green-500/20 text-green-300 border border-green-500/30",
        score >= 40 && score < 60 && "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30",
        score < 40 && "bg-primary/30 text-secondary/60 border border-glass-border",
        className
      )}
      animate={score >= 80 ? { boxShadow: ["0 0 10px rgba(136, 189, 242, 0.3)", "0 0 20px rgba(136, 189, 242, 0.5)", "0 0 10px rgba(136, 189, 242, 0.3)"] } : {}}
      transition={score >= 80 ? { duration: 2, repeat: Infinity } : {}}
    >
      {score}% Match
    </motion.span>
  );
};
