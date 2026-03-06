"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useState } from "react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  showValue?: boolean;
}

export const StarRating = ({
  value,
  onChange,
  readonly = false,
  size = "md",
  className,
  showValue = false,
}: StarRatingProps) => {
  const [hoverValue, setHoverValue] = useState(0);

  const sizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const handleClick = (rating: number) => {
    if (!readonly && onChange) {
      onChange(rating);
    }
  };

  const displayValue = hoverValue || value;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[1, 2, 3, 4, 5].map((rating) => (
        <motion.button
          key={rating}
          type="button"
          disabled={readonly}
          onClick={() => handleClick(rating)}
          onMouseEnter={() => !readonly && setHoverValue(rating)}
          onMouseLeave={() => setHoverValue(0)}
          whileHover={readonly ? undefined : { scale: 1.2 }}
          whileTap={readonly ? undefined : { scale: 0.9 }}
          className={cn(
            "transition-colors duration-200 focus:outline-none",
            readonly ? "cursor-default" : "cursor-pointer"
          )}
        >
          <Star
            className={cn(
              sizes[size],
              rating <= displayValue
                ? "fill-accent text-accent"
                : "fill-transparent text-primary/40"
            )}
          />
        </motion.button>
      ))}
      {showValue && (
        <span className="ml-2 text-sm text-secondary/60">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
};

// Trust Score Badge with animated stars
interface TrustScoreBadgeProps {
  score: number;
  className?: string;
}

export const TrustScoreBadge = ({ score, className }: TrustScoreBadgeProps) => {
  const normalizedScore = Math.min(5, Math.max(0, score));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full",
        "bg-accent/20 border border-accent/30",
        className
      )}
    >
      <Star className="w-4 h-4 fill-accent text-accent" />
      <span className="text-sm font-medium text-accent">
        {normalizedScore.toFixed(1)}
      </span>
    </motion.div>
  );
};
