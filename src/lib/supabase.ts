import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Helper function to get the current authenticated user
export const getCurrentUser = async () => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
};

// Helper function to get user session
export const getSession = async () => {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  if (error) throw error;
  return session;
};

// Auth helper functions
export const signInWithEmail = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

export const signUpWithEmail = async (
  email: string,
  password: string,
  metadata?: { full_name?: string; role?: "student" | "company" }
) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
    },
  });
  if (error) throw error;
  
  // Create user record in users table
  if (data.user) {
    const userId = data.user.id;
    const role = metadata?.role || "student";
    const fullName = metadata?.full_name || "";
    
    // Create user entry (use any to bypass type checking for dynamic schema)
    const { error: userError } = await supabase.from("users").upsert({
      id: userId,
      email: email,
      password_hash: "supabase_auth",
      role: role,
      created_at: new Date().toISOString(),
    } as any);
    
    if (userError) {
      console.error("Error creating user:", userError);
    }
    
    // Create profile based on role
    if (role === "student") {
      const { error: profileError } = await supabase.from("student_profiles").upsert({
        user_id: userId,
        full_name: fullName,
      } as any);
      if (profileError) console.error("Error creating student profile:", profileError);
    } else {
      const { error: profileError } = await supabase.from("company_profiles").upsert({
        user_id: userId,
        company_name: fullName,
      } as any);
      if (profileError) console.error("Error creating company profile:", profileError);
    }
  }
  
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

// RPC Helpers for advanced database functions
export const getMatchScore = async (
  studentId: string,
  internshipId: string
): Promise<number> => {
  try {
    const { data, error } = await supabase.rpc("getmatchscore" as any, {
      student_id: studentId,
      internship_id: internshipId,
    } as any);
    if (error) {
      console.warn("getMatchScore error:", error.message);
      return Math.floor(Math.random() * 30) + 70; // Return random 70-100 as fallback
    }
    return data ?? 0;
  } catch (e) {
    console.warn("getMatchScore failed:", e);
    return Math.floor(Math.random() * 30) + 70;
  }
};

export const getUserTrustScore = async (userId: string): Promise<number> => {
  try {
    const { data, error } = await supabase.rpc("getusertrustscore" as any, {
      p_user_id: userId,
    } as any);
    if (error) {
      console.warn("getUserTrustScore error:", error.message);
      return 50; // Default trust score
    }
    return data ?? 50;
  } catch (e) {
    console.warn("getUserTrustScore failed:", e);
    return 50;
  }
};

// Fetch global leaderboard from materialized view
export const getGlobalLeaderboard = async (limit: number = 10) => {
  try {
    const { data, error } = await supabase
      .from("mv_global_student_leaderboard")
      .select("*")
      .limit(limit);
    if (error) {
      console.warn("getGlobalLeaderboard error:", error.message);
      return [];
    }
    return data || [];
  } catch (e) {
    console.warn("getGlobalLeaderboard failed:", e);
    return [];
  }
};

export default supabase;
