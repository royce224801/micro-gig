// Database types for Supabase
// These types match YOUR actual database schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          password_hash?: string;
          role: "student" | "company" | "admin";
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          password_hash?: string;
          role: "student" | "company" | "admin";
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          password_hash?: string;
          role?: "student" | "company" | "admin";
          created_at?: string;
        };
      };
      student_profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          resume_url: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          resume_url?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          resume_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      company_profiles: {
        Row: {
          id: string;
          user_id: string;
          company_name: string;
          description: string | null;
          logo_url: string | null;
          website_url: string | null;
          industry: string | null;
          company_size: string | null;
          location: string | null;
          verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          company_name: string;
          description?: string | null;
          logo_url?: string | null;
          website_url?: string | null;
          industry?: string | null;
          company_size?: string | null;
          location?: string | null;
          verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          company_name?: string;
          description?: string | null;
          logo_url?: string | null;
          website_url?: string | null;
          industry?: string | null;
          company_size?: string | null;
          location?: string | null;
          verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      project_categories: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          icon?: string | null;
          created_at?: string;
        };
      };
      skills: {
        Row: {
          id: string;
          name: string;
          category: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: string | null;
          created_at?: string;
        };
      };
      student_skills: {
        Row: {
          id: string;
          student_id: string;
          skill_id: string;
          proficiency_level: number;
          verified: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          skill_id: string;
          proficiency_level?: number;
          verified?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          skill_id?: string;
          proficiency_level?: number;
          verified?: boolean;
          created_at?: string;
        };
      };
      micro_internships: {
        Row: {
          id: string;
          company_id: string;
          category_id: string | null;
          title: string;
          description: string;
          requirements: string | null;
          deliverables: string | null;
          budget: number;
          duration_days: number;
          max_applicants: number;
          status: "draft" | "open" | "in_progress" | "completed" | "cancelled";
          deadline: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          category_id?: string | null;
          title: string;
          description: string;
          requirements?: string | null;
          deliverables?: string | null;
          budget: number;
          duration_days: number;
          max_applicants?: number;
          status?: "draft" | "open" | "in_progress" | "completed" | "cancelled";
          deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          category_id?: string | null;
          title?: string;
          description?: string;
          requirements?: string | null;
          deliverables?: string | null;
          budget?: number;
          duration_days?: number;
          max_applicants?: number;
          status?: "draft" | "open" | "in_progress" | "completed" | "cancelled";
          deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      internship_skills: {
        Row: {
          id: string;
          internship_id: string;
          skill_id: string;
          importance: "required" | "preferred" | "nice_to_have";
          created_at: string;
        };
        Insert: {
          id?: string;
          internship_id: string;
          skill_id: string;
          importance?: "required" | "preferred" | "nice_to_have";
          created_at?: string;
        };
        Update: {
          id?: string;
          internship_id?: string;
          skill_id?: string;
          importance?: "required" | "preferred" | "nice_to_have";
          created_at?: string;
        };
      };
      assignments: {
        Row: {
          id: string;
          internship_id: string;
          student_id: string;
          status: "active" | "completed" | "terminated";
          started_at: string;
          completed_at: string | null;
          final_payment: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          internship_id: string;
          student_id: string;
          status?: "active" | "completed" | "terminated";
          started_at?: string;
          completed_at?: string | null;
          final_payment?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          internship_id?: string;
          student_id?: string;
          status?: "active" | "completed" | "terminated";
          started_at?: string;
          completed_at?: string | null;
          final_payment?: number | null;
          created_at?: string;
        };
      };
      applications: {
        Row: {
          id: string;
          internship_id: string;
          student_id: string;
          cover_letter: string | null;
          status: "pending" | "accepted" | "rejected" | "withdrawn";
          match_score: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          internship_id: string;
          student_id: string;
          cover_letter?: string | null;
          status?: "pending" | "accepted" | "rejected" | "withdrawn";
          match_score?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          internship_id?: string;
          student_id?: string;
          cover_letter?: string | null;
          status?: "pending" | "accepted" | "rejected" | "withdrawn";
          match_score?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      progress_tracker: {
        Row: {
          id: string;
          assignment_id: string;
          task_name: string;
          description: string | null;
          status: "not_started" | "in_progress" | "under_review" | "completed";
          is_approved: boolean;
          due_date: string | null;
          completed_at: string | null;
          feedback: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          assignment_id: string;
          task_name: string;
          description?: string | null;
          status?: "not_started" | "in_progress" | "under_review" | "completed";
          is_approved?: boolean;
          due_date?: string | null;
          completed_at?: string | null;
          feedback?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          assignment_id?: string;
          task_name?: string;
          description?: string | null;
          status?: "not_started" | "in_progress" | "under_review" | "completed";
          is_approved?: boolean;
          due_date?: string | null;
          completed_at?: string | null;
          feedback?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      certificates: {
        Row: {
          id: string;
          assignment_id: string;
          student_id: string;
          company_id: string;
          certificate_url: string;
          issued_at: string;
          skills_certified: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          assignment_id: string;
          student_id: string;
          company_id: string;
          certificate_url: string;
          issued_at?: string;
          skills_certified?: string[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          assignment_id?: string;
          student_id?: string;
          company_id?: string;
          certificate_url?: string;
          issued_at?: string;
          skills_certified?: string[] | null;
          created_at?: string;
        };
      };
      reviews: {
        Row: {
          id: string;
          assignment_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          assignment_id: string;
          reviewer_id: string;
          reviewee_id: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          assignment_id?: string;
          reviewer_id?: string;
          reviewee_id?: string;
          rating?: number;
          comment?: string | null;
          created_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          sender_id: string;
          receiver_id: string;
          assignment_id: string | null;
          content: string;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          sender_id: string;
          receiver_id: string;
          assignment_id?: string | null;
          content: string;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          sender_id?: string;
          receiver_id?: string;
          assignment_id?: string | null;
          content?: string;
          read?: boolean;
          created_at?: string;
        };
      };
      // Materialized View for leaderboard
      mv_global_student_leaderboard: {
        Row: {
          student_id: string;
          full_name: string;
          completed_gigs: number;
          total_earnings: number;
          trust_score: number;
          avatar_url: string | null;
        };
        Insert: never;
        Update: never;
      };
    };
    Functions: {
      getmatchscore: {
        Args: {
          student_id: string;
          internship_id: string;
        };
        Returns: number;
      };
      getusertrustscore: {
        Args: {
          user_id: string;
        };
        Returns: number;
      };
    };
  };
}

// Helper types for easier usage
export type User = Database["public"]["Tables"]["users"]["Row"];
export type StudentProfile =
  Database["public"]["Tables"]["student_profiles"]["Row"];
export type CompanyProfile =
  Database["public"]["Tables"]["company_profiles"]["Row"];
export type ProjectCategory =
  Database["public"]["Tables"]["project_categories"]["Row"];
export type Skill = Database["public"]["Tables"]["skills"]["Row"];
export type StudentSkill =
  Database["public"]["Tables"]["student_skills"]["Row"];
export type MicroInternship =
  Database["public"]["Tables"]["micro_internships"]["Row"];
export type InternshipSkill =
  Database["public"]["Tables"]["internship_skills"]["Row"];
export type Assignment = Database["public"]["Tables"]["assignments"]["Row"];
export type Application = Database["public"]["Tables"]["applications"]["Row"];
export type ProgressTask =
  Database["public"]["Tables"]["progress_tracker"]["Row"];
export type Certificate = Database["public"]["Tables"]["certificates"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];
export type Message = Database["public"]["Tables"]["messages"]["Row"];
export type LeaderboardEntry =
  Database["public"]["Tables"]["mv_global_student_leaderboard"]["Row"];

// Extended types with relations
export type MicroInternshipWithCompany = MicroInternship & {
  company_profiles: CompanyProfile;
  internship_skills: (InternshipSkill & { skills: Skill })[];
};

export type ApplicationWithDetails = Application & {
  micro_internships: MicroInternshipWithCompany;
  student_profiles: StudentProfile;
};

export type AssignmentWithDetails = Assignment & {
  micro_internships: MicroInternshipWithCompany;
  student_profiles: StudentProfile;
  progress_tracker: ProgressTask[];
};
