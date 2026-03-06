"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Image from "next/image";

interface AvatarProps {
  src?: string | null;
  alt?: string;
  fallback?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showRing?: boolean;
  ringColor?: "default" | "accent" | "success";
}

export const Avatar = ({
  src,
  alt = "Avatar",
  fallback,
  size = "md",
  className,
  showRing = false,
  ringColor = "default",
}: AvatarProps) => {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-lg",
  };

  const ringColors = {
    default: "ring-glass-border",
    accent: "ring-accent",
    success: "ring-green-500",
  };

  const getInitials = (name?: string) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative rounded-full overflow-hidden bg-primary/30 flex items-center justify-center",
        sizes[size],
        showRing && `ring-2 ${ringColors[ringColor]}`,
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 64px) 100vw, 64px"
        />
      ) : (
        <span className="font-medium text-secondary/80">
          {getInitials(fallback || alt)}
        </span>
      )}
    </motion.div>
  );
};

// Avatar Group for showing multiple users
interface AvatarGroupProps {
  avatars: Array<{
    src?: string | null;
    alt?: string;
    fallback?: string;
  }>;
  max?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const AvatarGroup = ({
  avatars,
  max = 4,
  size = "md",
  className,
}: AvatarGroupProps) => {
  const displayAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  const sizes = {
    sm: "w-7 h-7 text-xs -ml-2",
    md: "w-9 h-9 text-sm -ml-3",
    lg: "w-11 h-11 text-base -ml-4",
  };

  return (
    <div className={cn("flex items-center", className)}>
      {displayAvatars.map((avatar, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className={cn(
            "relative rounded-full overflow-hidden bg-primary/40 flex items-center justify-center border-2 border-background-dark",
            sizes[size],
            i === 0 && "ml-0"
          )}
        >
          {avatar.src ? (
            <Image
              src={avatar.src}
              alt={avatar.alt || "Avatar"}
              fill
              className="object-cover"
            />
          ) : (
            <span className="font-medium text-secondary/80">
              {avatar.fallback?.[0] || avatar.alt?.[0] || "?"}
            </span>
          )}
        </motion.div>
      ))}
      {remaining > 0 && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: max * 0.05 }}
          className={cn(
            "rounded-full bg-accent/20 flex items-center justify-center border-2 border-background-dark text-accent",
            sizes[size]
          )}
        >
          +{remaining}
        </motion.div>
      )}
    </div>
  );
};
