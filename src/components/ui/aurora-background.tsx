"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import React, { useEffect, useRef } from "react";

interface AuroraBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  showRadialGradient?: boolean;
}

export const AuroraBackground = ({
  className,
  children,
  showRadialGradient = true,
  ...props
}: AuroraBackgroundProps) => {
  return (
    <main>
      <div
        className={cn(
          "relative flex flex-col min-h-screen bg-background-dark text-secondary",
          className
        )}
        {...props}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div
            className={cn(
              `
              [--primary-aurora:repeating-linear-gradient(100deg,#6A89A7_10%,#88BDF2_15%,#384959_20%,#BDDDFC_25%,#6A89A7_30%)]
              [--secondary-aurora:repeating-linear-gradient(100deg,#384959_0%,#6A89A7_5%,#88BDF2_10%,#384959_15%,#BDDDFC_20%)]
              [--aurora:repeating-linear-gradient(100deg,#6A89A7_10%,#88BDF2_15%,#384959_20%,#BDDDFC_25%,#6A89A7_30%)]
              [background-image:var(--primary-aurora),var(--secondary-aurora)]
              [background-size:300%,_200%]
              [background-position:50%_50%,50%_50%]
              filter blur-[10px] invert-0
              after:content-[""] after:absolute after:inset-0 after:[background-image:var(--primary-aurora),var(--secondary-aurora)]
              after:[background-size:200%,_100%]
              after:animate-aurora after:[background-attachment:fixed] after:mix-blend-difference
              pointer-events-none
              absolute -inset-[10px] opacity-50
              will-change-transform`,
              showRadialGradient &&
                `[mask-image:radial-gradient(ellipse_at_100%_0%,black_10%,transparent_70%)]`
            )}
          />
        </div>
        {children}
      </div>
    </main>
  );
};
