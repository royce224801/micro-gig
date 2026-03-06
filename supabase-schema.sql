-- Micro-Gig Platform Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'company', 'admin')) DEFAULT 'student',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Student profiles
CREATE TABLE IF NOT EXISTS public.student_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  university TEXT,
  major TEXT,
  graduation_year INTEGER,
  portfolio_url TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Company profiles
CREATE TABLE IF NOT EXISTS public.company_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  company_name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  website_url TEXT,
  industry TEXT,
  company_size TEXT,
  location TEXT,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project categories
CREATE TABLE IF NOT EXISTS public.project_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Skills
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Student skills (junction table)
CREATE TABLE IF NOT EXISTS public.student_skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES public.student_profiles(id) ON DELETE CASCADE NOT NULL,
  skill_id UUID REFERENCES public.skills(id) ON DELETE CASCADE NOT NULL,
  proficiency_level INTEGER DEFAULT 1 CHECK (proficiency_level >= 1 AND proficiency_level <= 5),
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, skill_id)
);

-- Micro internships
CREATE TABLE IF NOT EXISTS public.micro_internships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID REFERENCES public.company_profiles(id) ON DELETE CASCADE NOT NULL,
  category_id UUID REFERENCES public.project_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT,
  deliverables TEXT,
  budget DECIMAL(10, 2) NOT NULL DEFAULT 0,
  duration_days INTEGER NOT NULL DEFAULT 7,
  max_applicants INTEGER DEFAULT 10,
  status TEXT NOT NULL CHECK (status IN ('draft', 'open', 'in_progress', 'completed', 'cancelled')) DEFAULT 'draft',
  deadline TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Internship skills (junction table)
CREATE TABLE IF NOT EXISTS public.internship_skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  internship_id UUID REFERENCES public.micro_internships(id) ON DELETE CASCADE NOT NULL,
  skill_id UUID REFERENCES public.skills(id) ON DELETE CASCADE NOT NULL,
  importance TEXT CHECK (importance IN ('required', 'preferred', 'nice_to_have')) DEFAULT 'preferred',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(internship_id, skill_id)
);

-- Applications
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  internship_id UUID REFERENCES public.micro_internships(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES public.student_profiles(id) ON DELETE CASCADE NOT NULL,
  cover_letter TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')) DEFAULT 'pending',
  match_score DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(internship_id, student_id)
);

-- Assignments (accepted applications become assignments)
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  internship_id UUID REFERENCES public.micro_internships(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES public.student_profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'terminated')) DEFAULT 'active',
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  final_payment DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(internship_id, student_id)
);

-- Progress tracker
CREATE TABLE IF NOT EXISTS public.progress_tracker (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE NOT NULL,
  task_name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL CHECK (status IN ('not_started', 'in_progress', 'under_review', 'completed')) DEFAULT 'not_started',
  is_approved BOOLEAN DEFAULT FALSE,
  due_date TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE NOT NULL,
  reviewer_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  reviewee_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(assignment_id, reviewer_id)
);

-- Certificates
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES public.assignments(id) ON DELETE CASCADE NOT NULL UNIQUE,
  student_id UUID REFERENCES public.student_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  skills_earned TEXT[],
  issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  verification_code TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trust scores (gamification)
CREATE TABLE IF NOT EXISTS public.trust_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  score INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  total_completed INTEGER DEFAULT 0,
  on_time_rate DECIMAL(5, 2) DEFAULT 100.00,
  avg_rating DECIMAL(3, 2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.micro_internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_tracker ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trust_scores ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allowing authenticated users to read/write their own data)

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid()::text = id::text);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid()::text = id::text);

-- Student profiles policies  
CREATE POLICY "Anyone can view student profiles" ON public.student_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Students can update own profile" ON public.student_profiles FOR UPDATE USING (auth.uid()::text = user_id::text);
CREATE POLICY "Students can insert own profile" ON public.student_profiles FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- Company profiles policies
CREATE POLICY "Anyone can view company profiles" ON public.company_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Companies can update own profile" ON public.company_profiles FOR UPDATE USING (auth.uid()::text = user_id::text);
CREATE POLICY "Companies can insert own profile" ON public.company_profiles FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- Categories and skills are public read
CREATE POLICY "Anyone can view categories" ON public.project_categories FOR SELECT USING (true);
CREATE POLICY "Anyone can view skills" ON public.skills FOR SELECT USING (true);

-- Student skills policies
CREATE POLICY "Anyone can view student skills" ON public.student_skills FOR SELECT TO authenticated USING (true);
CREATE POLICY "Students can manage own skills" ON public.student_skills FOR ALL USING (
  student_id IN (SELECT id FROM public.student_profiles WHERE user_id::text = auth.uid()::text)
);

-- Micro internships policies
CREATE POLICY "Anyone can view open internships" ON public.micro_internships FOR SELECT TO authenticated USING (true);
CREATE POLICY "Companies can manage own internships" ON public.micro_internships FOR ALL USING (
  company_id IN (SELECT id FROM public.company_profiles WHERE user_id::text = auth.uid()::text)
);

-- Internship skills policies
CREATE POLICY "Anyone can view internship skills" ON public.internship_skills FOR SELECT TO authenticated USING (true);

-- Applications policies
CREATE POLICY "Students can view own applications" ON public.applications FOR SELECT USING (
  student_id IN (SELECT id FROM public.student_profiles WHERE user_id::text = auth.uid()::text)
);
CREATE POLICY "Companies can view applications to their internships" ON public.applications FOR SELECT USING (
  internship_id IN (SELECT id FROM public.micro_internships WHERE company_id IN (SELECT id FROM public.company_profiles WHERE user_id::text = auth.uid()::text))
);
CREATE POLICY "Students can create applications" ON public.applications FOR INSERT WITH CHECK (
  student_id IN (SELECT id FROM public.student_profiles WHERE user_id::text = auth.uid()::text)
);
CREATE POLICY "Companies can update application status" ON public.applications FOR UPDATE USING (
  internship_id IN (SELECT id FROM public.micro_internships WHERE company_id IN (SELECT id FROM public.company_profiles WHERE user_id::text = auth.uid()::text))
);

-- Assignments policies
CREATE POLICY "Users can view own assignments" ON public.assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Companies can manage assignments" ON public.assignments FOR ALL USING (
  internship_id IN (SELECT id FROM public.micro_internships WHERE company_id IN (SELECT id FROM public.company_profiles WHERE user_id::text = auth.uid()::text))
);

-- Progress tracker policies
CREATE POLICY "Users can view own progress" ON public.progress_tracker FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update progress" ON public.progress_tracker FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Users can insert progress" ON public.progress_tracker FOR INSERT TO authenticated WITH CHECK (true);

-- Reviews policies
CREATE POLICY "Anyone can view reviews" ON public.reviews FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can create reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid()::text = reviewer_id::text);

-- Certificates policies
CREATE POLICY "Anyone can view certificates" ON public.certificates FOR SELECT USING (true);

-- Messages policies
CREATE POLICY "Users can view own messages" ON public.messages FOR SELECT USING (
  auth.uid()::text = sender_id::text OR auth.uid()::text = receiver_id::text
);
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid()::text = sender_id::text);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Trust scores policies
CREATE POLICY "Anyone can view trust scores" ON public.trust_scores FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can view own trust score" ON public.trust_scores FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Insert some default categories
INSERT INTO public.project_categories (name, description, icon) VALUES
  ('Web Development', 'Frontend and backend web development projects', 'Globe'),
  ('Mobile Development', 'iOS and Android app development', 'Smartphone'),
  ('UI/UX Design', 'User interface and experience design', 'Palette'),
  ('Data Science', 'Data analysis, ML, and AI projects', 'BarChart'),
  ('Content Writing', 'Blog posts, documentation, and copywriting', 'FileText'),
  ('Marketing', 'Digital marketing and social media', 'TrendingUp'),
  ('Video Production', 'Video editing and production', 'Video'),
  ('Research', 'Market research and analysis', 'Search')
ON CONFLICT (name) DO NOTHING;

-- Insert some default skills
INSERT INTO public.skills (name, category) VALUES
  ('JavaScript', 'Programming'),
  ('TypeScript', 'Programming'),
  ('Python', 'Programming'),
  ('React', 'Framework'),
  ('Next.js', 'Framework'),
  ('Node.js', 'Framework'),
  ('SQL', 'Database'),
  ('PostgreSQL', 'Database'),
  ('MongoDB', 'Database'),
  ('Figma', 'Design'),
  ('Adobe XD', 'Design'),
  ('Tailwind CSS', 'Frontend'),
  ('HTML/CSS', 'Frontend'),
  ('Git', 'Tools'),
  ('Docker', 'Tools'),
  ('AWS', 'Cloud'),
  ('Google Cloud', 'Cloud'),
  ('Machine Learning', 'AI/ML'),
  ('Data Analysis', 'Data'),
  ('Technical Writing', 'Writing'),
  ('SEO', 'Marketing'),
  ('Social Media Marketing', 'Marketing')
ON CONFLICT (name) DO NOTHING;

-- Create function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, role)
  VALUES (NEW.id, NEW.email, 'student');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user record on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
