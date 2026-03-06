"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";

interface BackgroundBeamsProps {
  className?: string;
}

export const BackgroundBeams = ({ className }: BackgroundBeamsProps) => {
  const [beams, setBeams] = useState<number[]>([]);

  useEffect(() => {
    // Generate random beam positions
    const beamCount = 12;
    const newBeams = Array.from({ length: beamCount }, (_, i) => i);
    setBeams(newBeams);
  }, []);

  return (
    <div
      className={cn(
        "absolute inset-0 overflow-hidden pointer-events-none",
        className
      )}
    >
      {beams.map((beam) => (
        <motion.div
          key={beam}
          className="absolute w-[2px] bg-gradient-to-t from-transparent via-accent/50 to-transparent"
          style={{
            left: `${(beam / beams.length) * 100 + Math.random() * 5}%`,
            height: `${150 + Math.random() * 100}px`,
          }}
          initial={{ y: "100vh", opacity: 0 }}
          animate={{
            y: "-100vh",
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "linear",
          }}
        />
      ))}

      {/* Subtle glow orbs */}
      <motion.div
        className="absolute w-96 h-96 rounded-full bg-accent/10 blur-3xl"
        animate={{
          x: ["-25%", "25%", "-25%"],
          y: ["-25%", "10%", "-25%"],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ left: "10%", top: "20%" }}
      />
      <motion.div
        className="absolute w-80 h-80 rounded-full bg-primary/15 blur-3xl"
        animate={{
          x: ["25%", "-25%", "25%"],
          y: ["10%", "-25%", "10%"],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ right: "10%", bottom: "20%" }}
      />
    </div>
  );
};
