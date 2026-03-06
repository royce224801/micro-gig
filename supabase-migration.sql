-- Migration to add missing columns to your existing tables
-- Run this in Supabase SQL Editor

-- Add missing columns to student_profiles
ALTER TABLE student_profiles 
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS university TEXT,
ADD COLUMN IF NOT EXISTS major TEXT,
ADD COLUMN IF NOT EXISTS graduation_year INTEGER,
ADD COLUMN IF NOT EXISTS portfolio_url TEXT,
ADD COLUMN IF NOT EXISTS github_url TEXT,
ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add missing columns to company_profiles
ALTER TABLE company_profiles 
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS website_url TEXT,
ADD COLUMN IF NOT EXISTS industry TEXT,
ADD COLUMN IF NOT EXISTS company_size TEXT,
ADD COLUMN IF NOT EXISTS location TEXT,
ADD COLUMN IF NOT EXISTS verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Rename website to website_url if it exists (run separately if needed)
-- ALTER TABLE company_profiles RENAME COLUMN website TO website_url;

-- Add missing columns to micro_internships  
ALTER TABLE micro_internships
ADD COLUMN IF NOT EXISTS requirements TEXT,
ADD COLUMN IF NOT EXISTS deliverables TEXT,
ADD COLUMN IF NOT EXISTS budget DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS duration_days INTEGER DEFAULT 7,
ADD COLUMN IF NOT EXISTS max_applicants INTEGER DEFAULT 10,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'open',
ADD COLUMN IF NOT EXISTS deadline TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Copy stipend to budget if budget doesn't have data
UPDATE micro_internships SET budget = COALESCE(stipend, 0) WHERE budget IS NULL OR budget = 0;

-- Add missing columns to applications
ALTER TABLE applications
ADD COLUMN IF NOT EXISTS cover_letter TEXT,
ADD COLUMN IF NOT EXISTS match_score DECIMAL(5,2),
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Rename applied_at to created_at if needed (applications already have applied_at)
-- The code can use either

-- Create assignments table if not exists
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  internship_id UUID REFERENCES micro_internships(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES student_profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'active',
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  final_payment DECIMAL(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(internship_id, student_id)
);

-- Create progress_tracker table if not exists
CREATE TABLE IF NOT EXISTS progress_tracker (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE NOT NULL,
  task_name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'not_started',
  is_approved BOOLEAN DEFAULT FALSE,
  due_date TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create trust_scores table if not exists
CREATE TABLE IF NOT EXISTS trust_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  score INTEGER DEFAULT 50,
  level INTEGER DEFAULT 1,
  total_completed INTEGER DEFAULT 0,
  on_time_rate DECIMAL(5,2) DEFAULT 100.00,
  avg_rating DECIMAL(3,2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reviews table if not exists
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE NOT NULL,
  reviewer_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  reviewee_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(assignment_id, reviewer_id)
);

-- Create certificates table if not exists
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID REFERENCES assignments(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES student_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  skills_earned TEXT[],
  issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  verification_code TEXT UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table if not exists  
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create skills table if not exists
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create student_skills table if not exists
CREATE TABLE IF NOT EXISTS student_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES student_profiles(id) ON DELETE CASCADE NOT NULL,
  skill_id UUID REFERENCES skills(id) ON DELETE CASCADE NOT NULL,
  proficiency_level INTEGER DEFAULT 1,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, skill_id)
);

-- Create internship_skills table if not exists
CREATE TABLE IF NOT EXISTS internship_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  internship_id UUID REFERENCES micro_internships(id) ON DELETE CASCADE NOT NULL,
  skill_id UUID REFERENCES skills(id) ON DELETE CASCADE NOT NULL,
  importance TEXT DEFAULT 'preferred',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(internship_id, skill_id)
);

-- Insert some skills
INSERT INTO skills (name, category) VALUES
  ('JavaScript', 'Programming'),
  ('TypeScript', 'Programming'),
  ('Python', 'Programming'),
  ('React', 'Framework'),
  ('Node.js', 'Framework'),
  ('SQL', 'Database'),
  ('Figma', 'Design'),
  ('Git', 'Tools')
ON CONFLICT (name) DO NOTHING;

-- Create RPC functions
CREATE OR REPLACE FUNCTION getmatchscore(student_id UUID, internship_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN 75; -- Default match score for now
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION getusertrustscore(user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  score INTEGER;
BEGIN
  SELECT COALESCE(ts.score, 50) INTO score
  FROM trust_scores ts
  WHERE ts.user_id = getusertrustscore.user_id;
  RETURN COALESCE(score, 50);
END;
$$ LANGUAGE plpgsql;

-- Create materialized view for leaderboard
DROP MATERIALIZED VIEW IF EXISTS mv_global_student_leaderboard;
CREATE MATERIALIZED VIEW mv_global_student_leaderboard AS
SELECT 
  sp.id as student_id,
  sp.full_name,
  0 as completed_gigs,
  0 as total_earnings,
  50 as trust_score,
  sp.avatar_url
FROM student_profiles sp;

-- Grant permissions
GRANT SELECT ON mv_global_student_leaderboard TO anon, authenticated;
GRANT EXECUTE ON FUNCTION getmatchscore(UUID, UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION getusertrustscore(UUID) TO anon, authenticated;

-- Initialize trust scores for existing users
INSERT INTO trust_scores (user_id, score, level)
SELECT id, 50, 1 FROM users WHERE NOT EXISTS (SELECT 1 FROM trust_scores WHERE trust_scores.user_id = users.id);
