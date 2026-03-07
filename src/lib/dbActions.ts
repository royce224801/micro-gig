import { supabase } from "./supabase";

// Types for responses
interface DbResponse<T> {
  data: T | null;
  error: string | null;
}

// Helper to cast supabase queries to bypass strict typing
const db = supabase as any;

// ============== AUTH USER DATA ==============

export async function getCurrentUser(): Promise<DbResponse<any>> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) return { data: null, error: error.message };
    
    if (user) {
      const { data: userData, error: userError } = await db
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();
      
      if (userError) return { data: user, error: null };
      return { data: { ...user, ...(userData || {}) }, error: null };
    }
    
    return { data: null, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== STUDENT PROFILE ==============

export async function getStudentProfile(userId: string): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("student_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function updateStudentProfile(
  userId: string,
  profileData: {
    full_name?: string;
    resume_url?: string;
    bio?: string;
    university?: string;
    major?: string;
    graduation_year?: number | null;
    avatar_url?: string;
    portfolio_url?: string;
    github_url?: string;
    linkedin_url?: string;
  }
): Promise<DbResponse<any>> {
  try {
    // First try to update
    const { data, error } = await db
      .from("student_profiles")
      .update({ ...profileData, updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .select();
    
    // If update returned empty (no existing profile), insert new one
    if (!error && (!data || data.length === 0)) {
      const { data: insertData, error: insertError } = await db
        .from("student_profiles")
        .insert({ user_id: userId, ...profileData, updated_at: new Date().toISOString() })
        .select()
        .single();
      
      if (insertError) return { data: null, error: insertError.message };
      return { data: insertData, error: null };
    }
    
    if (error) return { data: null, error: error.message };
    return { data: data?.[0] || null, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== COMPANY PROFILE ==============

export async function getCompanyProfile(userId: string): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("company_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function updateCompanyProfile(
  userId: string,
  profileData: {
    company_name?: string;
    description?: string;
    website?: string;
  }
): Promise<DbResponse<any>> {
  try {
    // First try to update
    const { data, error } = await db
      .from("company_profiles")
      .update({ ...profileData, updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .select();
    
    // If update returned empty (no existing profile), insert new one
    if (!error && (!data || data.length === 0)) {
      const { data: insertData, error: insertError } = await db
        .from("company_profiles")
        .insert({ user_id: userId, ...profileData, updated_at: new Date().toISOString() })
        .select()
        .single();
      
      if (insertError) return { data: null, error: insertError.message };
      return { data: insertData, error: null };
    }
    
    if (error) return { data: null, error: error.message };
    return { data: data?.[0] || null, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== INTERNSHIPS ==============

export async function getInternships(): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("micro_internships")
      .select(`
        *,
        company_profiles (id, company_name, description, website)
      `)
      .order("created_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getInternshipById(id: string): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("micro_internships")
      .select(`
        *,
        company_profiles (id, company_name, description, website)
      `)
      .eq("id", id)
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function createInternship(internshipData: {
  company_id: string;
  category_id?: string;
  title: string;
  description: string;
  duration: string;
  stipend: number;
}): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("micro_internships")
      .insert({
        ...internshipData,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function updateInternship(
  id: string,
  internshipData: {
    title?: string;
    description?: string;
    duration?: string;
    stipend?: number;
    category_id?: string;
  }
): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("micro_internships")
      .update(internshipData)
      .eq("id", id)
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function deleteInternship(id: string): Promise<DbResponse<boolean>> {
  try {
    const { error } = await db
      .from("micro_internships")
      .delete()
      .eq("id", id);
    
    if (error) return { data: false, error: error.message };
    return { data: true, error: null };
  } catch (err: any) {
    return { data: false, error: err.message };
  }
}

// ============== APPLICATIONS ==============

export async function applyToInternship(
  internshipId: string,
  studentId: string
): Promise<DbResponse<any>> {
  try {
    const { data: existing } = await db
      .from("applications")
      .select("id")
      .eq("internship_id", internshipId)
      .eq("student_id", studentId)
      .single();
    
    if (existing) {
      return { data: null, error: "Already applied to this internship" };
    }
    
    const { data, error } = await db
      .from("applications")
      .insert({
        internship_id: internshipId,
        student_id: studentId,
        status: "pending",
        applied_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getApplications(studentId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("applications")
      .select(`
        *,
        micro_internships (
          *,
          company_profiles (id, company_name)
        )
      `)
      .eq("student_id", studentId)
      .order("applied_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getApplicationsByCompany(companyId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("applications")
      .select(`
        *,
        student_profiles (*),
        micro_internships!inner (*)
      `)
      .eq("micro_internships.company_id", companyId)
      .order("applied_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function updateApplicationStatus(
  applicationId: string,
  status: "pending" | "accepted" | "rejected" | "completed"
): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("applications")
      .update({ status })
      .eq("id", applicationId)
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== BOOKMARKS ==============

export async function bookmarkInternship(
  studentId: string,
  internshipId: string
): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("bookmarks")
      .insert({
        student_id: studentId,
        internship_id: internshipId,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function removeBookmark(
  studentId: string,
  internshipId: string
): Promise<DbResponse<boolean>> {
  try {
    const { error } = await db
      .from("bookmarks")
      .delete()
      .match({ student_id: studentId, internship_id: internshipId });
    
    if (error) return { data: false, error: error.message };
    return { data: true, error: null };
  } catch (err: any) {
    return { data: false, error: err.message };
  }
}

export async function getBookmarks(studentId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("bookmarks")
      .select(`
        *,
        micro_internships (
          *,
          company_profiles (id, company_name)
        )
      `)
      .eq("student_id", studentId)
      .order("created_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== ASSIGNMENTS ==============

export async function getAssignmentsByInternship(internshipId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("assignments")
      .select("*")
      .eq("internship_id", internshipId)
      .order("created_at", { ascending: true });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function createAssignment(assignmentData: {
  internship_id: string;
  title: string;
  description: string;
  deadline?: string;
}): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("assignments")
      .insert({
        internship_id: assignmentData.internship_id,
        title: assignmentData.title,
        description: assignmentData.description,
        deadline: assignmentData.deadline || null,
      })
      .select()
      .single();

    if (error) return { data: null, error: error.message };

    // Backfill progress_tracker for any already-accepted applications on this internship
    const { data: acceptedApps } = await db
      .from("applications")
      .select("id")
      .eq("internship_id", assignmentData.internship_id)
      .eq("status", "accepted");

    if (acceptedApps && acceptedApps.length > 0) {
      const progressRows = acceptedApps.map((app: any) => ({
        application_id: app.id,
        assignment_id: data.id,
        status: "in_progress",
        is_approved: false,
      }));
      await db.from("progress_tracker").insert(progressRows);
    }

    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== ACCEPT STUDENT WITH AUTO PROGRESS CREATION ==============

export async function acceptStudentAndCreateProgress(
  applicationId: string,
  internshipId: string
): Promise<DbResponse<any>> {
  try {
    // 1. Update application status to accepted
    const { data: appData, error: appError } = await db
      .from("applications")
      .update({ status: "accepted" })
      .eq("id", applicationId)
      .select()
      .single();
    
    if (appError) return { data: null, error: appError.message };

    // 2. Fetch all assignments for this internship
    const { data: assignments, error: assignError } = await db
      .from("assignments")
      .select("id")
      .eq("internship_id", internshipId);
    
    if (assignError) return { data: null, error: assignError.message };

    // 3. Create progress_tracker record for each assignment
    if (assignments && assignments.length > 0) {
      const progressRecords = assignments.map((a: any) => ({
        application_id: applicationId,
        assignment_id: a.id,
        status: "in_progress",
        is_approved: false,
      }));

      const { error: progressError } = await db
        .from("progress_tracker")
        .insert(progressRecords);
      
      if (progressError) return { data: null, error: progressError.message };
    }

    return { data: appData, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== PROGRESS TRACKER ==============

export async function getProgressByApplication(applicationId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("progress_tracker")
      .select(`
        id,
        status,
        is_approved,
        repo_url,
        updated_at,
        assignments (id, title, description, deadline)
      `)
      .eq("application_id", applicationId)
      .order("updated_at", { ascending: true });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getProgressByCompany(internshipId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("progress_tracker")
      .select(`
        id,
        status,
        is_approved,
        repo_url,
        updated_at,
        assignments (id, title, description, deadline),
        applications (id, student_id, student_profiles (full_name))
      `)
      .eq("status", "under_review");
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function submitAssignmentRepo(
  trackerId: string,
  repoUrl: string
): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("progress_tracker")
      .update({
        repo_url: repoUrl,
        status: "under_review",
        updated_at: new Date().toISOString(),
      })
      .eq("id", trackerId)
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function verifyAssignment(trackerId: string): Promise<DbResponse<any>> {
  try {
    // 1. Mark the progress_tracker row as approved
    const { data, error } = await db
      .from("progress_tracker")
      .update({
        status: "approved",
        is_approved: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", trackerId)
      .select("id, application_id")
      .single();

    if (error) return { data: null, error: error.message };

    // 2. Walk up to find the student's user_id via application → student_profiles
    const { data: appData, error: appError } = await db
      .from("applications")
      .select("student_id")
      .eq("id", data.application_id)
      .single();

    if (appError || !appData) return { data, error: null }; // non-fatal

    const { data: profileData, error: profileError } = await db
      .from("student_profiles")
      .select("user_id")
      .eq("id", appData.student_id)
      .single();

    if (profileError || !profileData) return { data, error: null }; // non-fatal

    const userId = profileData.user_id;

    // 3. Fetch current trust score
    const { data: tsData } = await db
      .from("trust_scores")
      .select("score, total_completed, level")
      .eq("user_id", userId)
      .single();

    if (tsData) {
      const newCompleted = (tsData.total_completed || 0) + 1;
      const newScore = Math.min(100, (tsData.score || 50) + 5); // +5 per verified assignment
      const newLevel = newScore >= 90 ? 5 : newScore >= 75 ? 4 : newScore >= 60 ? 3 : newScore >= 40 ? 2 : 1;

      await db
        .from("trust_scores")
        .update({
          total_completed: newCompleted,
          score: newScore,
          level: newLevel,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", userId);
    } else {
      // Insert if missing
      await db.from("trust_scores").insert({
        user_id: userId,
        score: 55,
        level: 1,
        total_completed: 1,
      });
    }

    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getProgressByAssignment(assignmentId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("progress_tracker")
      .select("*")
      .eq("assignment_id", assignmentId)
      .order("updated_at", { ascending: true });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== MESSAGING ==============

export async function sendMessage(
  senderId: string,
  receiverId: string,
  content: string
): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("messages")
      .insert({
        sender_id: senderId,
        receiver_id: receiverId,
        content,
        is_read: false,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getMessages(userId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getConversation(
  userId: string,
  otherUserId: string
): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`
      )
      .order("created_at", { ascending: true });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function markMessageAsRead(messageId: string): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("messages")
      .update({ is_read: true })
      .eq("id", messageId)
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== REVIEWS ==============

export async function createReview(reviewData: {
  assignment_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment?: string;
}): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("reviews")
      .insert({
        ...reviewData,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getReviews(assignmentId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("reviews")
      .select("*")
      .eq("assignment_id", assignmentId)
      .order("created_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getReviewsByUser(userId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("reviews")
      .select("*")
      .eq("reviewee_id", userId)
      .order("created_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== CERTIFICATES ==============

export async function getCertificates(studentId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("certificates")
      .select(`
        *,
        assignments (
          *,
          micro_internships (
            *,
            company_profiles (id, company_name)
          )
        )
      `)
      .eq("student_id", studentId)
      .order("issued_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getCertificateById(certificateId: string): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("certificates")
      .select(`
        *,
        student_profiles (id, full_name),
        assignments (
          *,
          micro_internships (
            *,
            company_profiles (id, company_name)
          )
        )
      `)
      .eq("id", certificateId)
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function createCertificate(certificateData: {
  student_id: string;
  assignment_id: string;
  certificate_url?: string;
}): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("certificates")
      .insert({
        ...certificateData,
        issued_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== SKILLS ==============

export async function getAllSkills(): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("skills")
      .select("*")
      .order("skill_name", { ascending: true });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getStudentSkills(studentId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("student_skills")
      .select(`
        *,
        skills (id, skill_name)
      `)
      .eq("student_id", studentId);
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function addStudentSkill(
  studentId: string,
  skillId: string
): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("student_skills")
      .insert({
        student_id: studentId,
        skill_id: skillId,
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function removeStudentSkill(
  studentId: string,
  skillId: string
): Promise<DbResponse<boolean>> {
  try {
    const { error } = await db
      .from("student_skills")
      .delete()
      .match({ student_id: studentId, skill_id: skillId });
    
    if (error) return { data: false, error: error.message };
    return { data: true, error: null };
  } catch (err: any) {
    return { data: false, error: err.message };
  }
}

export async function getInternshipSkills(internshipId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("internship_skills")
      .select(`
        *,
        skills (id, skill_name)
      `)
      .eq("internship_id", internshipId);
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== TRUST SCORE ==============

export async function getTrustScore(userId: string): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("trust_scores")
      .select("*")
      .eq("user_id", userId)
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function updateTrustScore(
  userId: string,
  score: number
): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("trust_scores")
      .upsert({
        user_id: userId,
        score,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== ADMIN DASHBOARD ==============

export async function getAdminDashboard(): Promise<DbResponse<any>> {
  try {
    const { data, error } = await db
      .from("view_admin_dashboard")
      .select("*")
      .single();
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== COMPANY APPROVALS ==============

export async function getCompanyPendingApprovals(companyId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("view_company_pending_approvals")
      .select("*")
      .eq("company_id", companyId);
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== PROJECT CATEGORIES ==============

export async function getProjectCategories(): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("project_categories")
      .select("*")
      .order("name", { ascending: true });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

// ============== UTILITY FUNCTIONS ==============

export async function getInternshipsByCompany(companyId: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("micro_internships")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function searchInternships(query: string): Promise<DbResponse<any[]>> {
  try {
    const { data, error } = await db
      .from("micro_internships")
      .select(`
        *,
        company_profiles (id, company_name)
      `)
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      .order("created_at", { ascending: false });
    
    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err.message };
  }
}

export async function getUnreadMessagesCount(userId: string): Promise<DbResponse<number>> {
  try {
    const { count, error } = await db
      .from("messages")
      .select("*", { count: "exact", head: true })
      .eq("receiver_id", userId)
      .eq("is_read", false);
    
    if (error) return { data: 0, error: error.message };
    return { data: count || 0, error: null };
  } catch (err: any) {
    return { data: 0, error: err.message };
  }
}
