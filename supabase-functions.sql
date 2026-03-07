-- Additional functions and views for Micro-Gig Platform
-- Run this AFTER the main schema

-- Migration: Add repo_url to progress_tracker
ALTER TABLE progress_tracker ADD COLUMN IF NOT EXISTS repo_url TEXT;

-- Function to get match score between student and internship
CREATE OR REPLACE FUNCTION getmatchscore(student_id UUID, internship_id UUID)
RETURNS INTEGER AS $$
DECLARE
  match_score INTEGER := 0;
  total_required INTEGER := 0;
  matched_skills INTEGER := 0;
BEGIN
  -- Count required skills for the internship
  SELECT COUNT(*) INTO total_required
  FROM internship_skills
  WHERE internship_skills.internship_id = getmatchscore.internship_id
  AND importance = 'required';
  
  -- If no required skills, return 100%
  IF total_required = 0 THEN
    RETURN 100;
  END IF;
  
  -- Count matched skills
  SELECT COUNT(*) INTO matched_skills
  FROM internship_skills isk
  INNER JOIN student_skills ss ON ss.skill_id = isk.skill_id
  INNER JOIN student_profiles sp ON sp.id = ss.student_id
  WHERE isk.internship_id = getmatchscore.internship_id
  AND sp.id = getmatchscore.student_id
  AND isk.importance = 'required';
  
  -- Calculate match percentage
  match_score := (matched_skills * 100) / total_required;
  
  RETURN match_score;
END;
$$ LANGUAGE plpgsql;

-- Function to get user trust score
CREATE OR REPLACE FUNCTION getusertrustscore(user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  trust_score INTEGER := 50; -- Default score
BEGIN
  SELECT COALESCE(score, 50) INTO trust_score
  FROM trust_scores
  WHERE trust_scores.user_id = getusertrustscore.user_id;
  
  RETURN trust_score;
END;
$$ LANGUAGE plpgsql;

-- Create materialized view for leaderboard
DROP MATERIALIZED VIEW IF EXISTS mv_global_student_leaderboard;

CREATE MATERIALIZED VIEW mv_global_student_leaderboard AS
SELECT 
  sp.id,
  sp.full_name,
  sp.avatar_url,
  sp.university,
  COALESCE(ts.score, 0) as trust_score,
  COALESCE(ts.total_completed, 0) as completed_gigs,
  COALESCE(ts.avg_rating, 0) as avg_rating,
  ROW_NUMBER() OVER (ORDER BY COALESCE(ts.score, 0) DESC) as rank
FROM student_profiles sp
LEFT JOIN users u ON u.id = sp.user_id
LEFT JOIN trust_scores ts ON ts.user_id = u.id
ORDER BY trust_score DESC;

-- Create index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_leaderboard_id ON mv_global_student_leaderboard(id);

-- Function to refresh leaderboard (call periodically or on-demand)
CREATE OR REPLACE FUNCTION refresh_leaderboard()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_global_student_leaderboard;
END;
$$ LANGUAGE plpgsql;

-- Update the handle_new_user function to also create profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
  user_full_name TEXT;
BEGIN
  -- Get role and name from metadata
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');
  user_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User');
  
  -- Insert into users table
  INSERT INTO public.users (id, email, role)
  VALUES (NEW.id, NEW.email, user_role)
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    role = EXCLUDED.role;
  
  -- Create profile based on role
  IF user_role = 'student' THEN
    INSERT INTO public.student_profiles (user_id, full_name)
    VALUES (NEW.id, user_full_name)
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Initialize trust score
    INSERT INTO public.trust_scores (user_id, score, level)
    VALUES (NEW.id, 50, 1)
    ON CONFLICT (user_id) DO NOTHING;
  ELSIF user_role = 'company' THEN
    INSERT INTO public.company_profiles (user_id, company_name)
    VALUES (NEW.id, user_full_name)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION getmatchscore(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION getusertrustscore(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION refresh_leaderboard() TO authenticated;

-- Grant select on materialized view
GRANT SELECT ON mv_global_student_leaderboard TO authenticated;
GRANT SELECT ON mv_global_student_leaderboard TO anon;

-- Refresh the materialized view initially
REFRESH MATERIALIZED VIEW mv_global_student_leaderboard;
