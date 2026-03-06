"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, Building2, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { GlassCard, Button, Input } from "@/components/ui";
import { signInWithEmail, signUpWithEmail, supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";
type UserRole = "student" | "company";

export const AuthForm = () => {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [role, setRole] = useState<UserRole>("student");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    confirmPassword: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (mode === "register") {
        if (formData.password !== formData.confirmPassword) {
          throw new Error("Passwords do not match");
        }
        if (formData.password.length < 6) {
          throw new Error("Password must be at least 6 characters");
        }
        await signUpWithEmail(formData.email, formData.password, {
          full_name: formData.fullName,
          role,
        });
        // Redirect based on selected role for new users
        router.push(role === "student" ? "/student/dashboard" : "/company/dashboard");
      } else {
        const { user } = await signInWithEmail(formData.email, formData.password);
        
        // Fetch user's role from database
        const { data: userData } = await supabase
          .from("users")
          .select("role")
          .eq("id", user.id)
          .single();
        
        const userRole = (userData as any)?.role || "student";
        router.push(userRole === "student" ? "/student/dashboard" : "/company/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === "login" ? "register" : "login");
    setError(null);
  };

  return (
    <GlassCard
      className="w-full max-w-md p-8"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: 0.2,
      }}
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.h2
          className="text-2xl font-bold text-secondary"
          key={mode}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </motion.h2>
        <p className="text-secondary/60 mt-2">
          {mode === "login"
            ? "Sign in to continue your journey"
            : "Join the micro-gig revolution"}
        </p>
      </div>

      {/* Role Toggle (for register) */}
      <AnimatePresence mode="wait">
        {mode === "register" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6"
          >
            <p className="text-sm text-secondary/60 mb-3">I am a:</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={cn(
                  "flex items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-300",
                  role === "student"
                    ? "bg-accent/20 border-accent text-accent shadow-glow"
                    : "bg-primary/10 border-glass-border text-secondary/60 hover:border-accent/50"
                )}
              >
                <User className="w-4 h-4" />
                <span className="font-medium">Student</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("company")}
                className={cn(
                  "flex items-center justify-center gap-2 p-3 rounded-xl border transition-all duration-300",
                  role === "company"
                    ? "bg-accent/20 border-accent text-accent shadow-glow"
                    : "bg-primary/10 border-glass-border text-secondary/60 hover:border-accent/50"
                )}
              >
                <Building2 className="w-4 h-4" />
                <span className="font-medium">Company</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <AnimatePresence mode="wait">
          {mode === "register" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Input
                name="fullName"
                placeholder={role === "student" ? "Full Name" : "Company Name"}
                value={formData.fullName}
                onChange={handleInputChange}
                leftIcon={role === "student" ? <User className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                required
              />
            </motion.div>
          )}
        </AnimatePresence>

        <Input
          name="email"
          type="email"
          placeholder="Email address"
          value={formData.email}
          onChange={handleInputChange}
          leftIcon={<Mail className="w-5 h-5" />}
          required
        />

        <Input
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleInputChange}
          leftIcon={<Lock className="w-5 h-5" />}
          required
        />

        <AnimatePresence mode="wait">
          {mode === "register" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Input
                name="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                leftIcon={<Lock className="w-5 h-5" />}
                required
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit button */}
        <Button
          type="submit"
          className="w-full"
          isLoading={isLoading}
          rightIcon={!isLoading && <ArrowRight className="w-4 h-4" />}
        >
          {mode === "login" ? "Sign In" : "Create Account"}
        </Button>
      </form>

      {/* Toggle mode */}
      <div className="mt-6 text-center">
        <p className="text-sm text-secondary/60">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}
        </p>
        <button
          type="button"
          onClick={toggleMode}
          className="mt-1 text-accent hover:text-accent/80 font-medium transition-colors"
        >
          {mode === "login" ? "Create one" : "Sign in"}
        </button>
      </div>
    </GlassCard>
  );
};
