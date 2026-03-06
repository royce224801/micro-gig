"use client";

import { cn } from "@/lib/utils";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import React, { useRef, useState } from "react";

interface ThreeDCardProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
}

export const ThreeDCard = ({
  children,
  className,
  containerClassName,
}: ThreeDCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <div
      className={cn("perspective-1000", containerClassName)}
      style={{ perspective: "1000px" }}
    >
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "relative transition-all duration-200 ease-linear",
          className
        )}
      >
        {/* Glare effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.1) 45%, transparent 50%)",
            opacity: isHovered ? 1 : 0,
            transform: "translateZ(1px)",
          }}
          animate={{
            backgroundPosition: isHovered ? "200% 0%" : "0% 0%",
          }}
          transition={{ duration: 0.5 }}
        />
        {children}
      </motion.div>
    </div>
  );
};

// 3D Pin Card variant (floating effect)
interface PinCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  href?: string;
}

export const PinCard = ({ children, className, title, href }: PinCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const CardWrapper = href ? "a" as const : "div" as const;

  return (
    <div className="relative group">
      {/* Pin/Dot */}
      <motion.div
        className="absolute -top-2 left-1/2 -translate-x-1/2 z-10"
        animate={{
          y: isHovered ? -8 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 20,
        }}
      >
        <div className="w-3 h-3 rounded-full bg-accent shadow-glow" />
        <div className="w-px h-4 bg-accent/50 mx-auto" />
      </motion.div>

      {/* Card */}
      <ThreeDCard
        containerClassName="mt-4"
        className={cn(
          "bg-primary/20 backdrop-blur-xl border border-glass-border rounded-2xl",
          "shadow-glass overflow-hidden",
          isHovered && "shadow-glow",
          className
        )}
      >
        <CardWrapper
          href={href || undefined}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="block"
        >
          {title && (
            <div className="px-4 py-3 border-b border-glass-border bg-primary/10">
              <h3 className="text-sm font-medium text-secondary">{title}</h3>
            </div>
          )}
          <div className="p-4">{children}</div>
        </CardWrapper>
      </ThreeDCard>
    </div>
  );
};

// Glare Card Effect
interface GlareCardProps {
  children: React.ReactNode;
  className?: string;
}

export const GlareCard = ({ children, className }: GlareCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [glarePosition, setGlarePosition] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlarePosition({ x, y });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        "bg-primary/20 backdrop-blur-xl border border-glass-border",
        className
      )}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Glare overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${glarePosition.x}% ${glarePosition.y}%, rgba(255,255,255,0.15) 0%, transparent 50%)`,
        }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
      {children}
    </motion.div>
  );
};
