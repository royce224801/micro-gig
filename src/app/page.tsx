"use client";

import { motion } from "framer-motion";
import { Sparkles, Zap, Trophy, Shield, ArrowDown } from "lucide-react";
import { AuroraBackground, BackgroundBeams } from "@/components/ui";
import { AuthForm } from "@/components/auth/auth-form";

export default function LandingPage() {
  return (
    <AuroraBackground showRadialGradient>
      <BackgroundBeams />
      
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Hero Section */}
        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content - Branding */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                type: "spring",
                stiffness: 100,
                damping: 15,
              }}
              className="text-center lg:text-left"
            >
              {/* Logo/Brand */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30 mb-6"
              >
                <Sparkles className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium text-accent">
                  The Future of Internships
                </span>
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                className="text-4xl sm:text-5xl lg:text-6xl font-bold text-secondary leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                  delay: 0.2,
                }}
              >
                Build Skills.
                <br />
                <span className="text-gradient">Earn Experience.</span>
                <br />
                Launch Careers.
              </motion.h1>

              {/* Subheading */}
              <motion.p
                className="mt-6 text-lg text-secondary/70 max-w-lg mx-auto lg:mx-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                  delay: 0.3,
                }}
              >
                Connect with micro-internships that match your skills. Complete
                real projects, get certified, and build your professional
                portfolio.
              </motion.p>

              {/* Feature Pills */}
              <motion.div
                className="mt-8 flex flex-wrap gap-3 justify-center lg:justify-start"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                  delay: 0.4,
                }}
              >
                <FeaturePill
                  icon={<Zap className="w-4 h-4" />}
                  text="Smart Matching"
                />
                <FeaturePill
                  icon={<Trophy className="w-4 h-4" />}
                  text="Gamified Progress"
                />
                <FeaturePill
                  icon={<Shield className="w-4 h-4" />}
                  text="Verified Certificates"
                />
              </motion.div>

              {/* Stats */}
              <motion.div
                className="mt-10 grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                  delay: 0.5,
                }}
              >
                <StatItem value="10K+" label="Students" />
                <StatItem value="500+" label="Companies" />
                <StatItem value="25K+" label="Gigs Completed" />
              </motion.div>
            </motion.div>

            {/* Right Content - Auth Form */}
            <div className="flex justify-center lg:justify-end">
              <AuthForm />
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <ArrowDown className="w-6 h-6 text-secondary/40" />
          </motion.div>
        </motion.div>
      </div>
    </AuroraBackground>
  );
}

// Feature Pill Component
function FeaturePill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-glass-border backdrop-blur-sm">
      <span className="text-accent">{icon}</span>
      <span className="text-sm font-medium text-secondary/80">{text}</span>
    </div>
  );
}

// Stat Item Component
function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <motion.p
        className="text-2xl font-bold text-accent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        {value}
      </motion.p>
      <p className="text-sm text-secondary/60">{label}</p>
    </div>
  );
}
