"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Edit2, Save, Github, Linkedin, Globe, Loader2, GraduationCap } from "lucide-react";
import { GlassCard, Button, Input, Textarea, Avatar, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getCurrentUser, getStudentProfile, updateStudentProfile, getStudentSkills } from "@/lib/dbActions";

export default function StudentProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    bio: "",
    university: "",
    major: "",
    graduationYear: "",
    github: "",
    linkedin: "",
    portfolio: "",
    resumeUrl: "",
  });
  const [skills, setSkills] = useState<string[]>([]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data: user } = await getCurrentUser();
        if (user) {
          setUserId(user.id);
          setProfile((prev) => ({ ...prev, email: user.email || "" }));
          
          const { data: studentProfile } = await getStudentProfile(user.id);
          if (studentProfile) {
            setProfile((prev) => ({
              ...prev,
              name: studentProfile.full_name || "",
              bio: studentProfile.bio || "",
              university: studentProfile.university || "",
              major: studentProfile.major || "",
              graduationYear: studentProfile.graduation_year?.toString() || "",
              github: studentProfile.github_url || "",
              linkedin: studentProfile.linkedin_url || "",
              portfolio: studentProfile.portfolio_url || "",
              resumeUrl: studentProfile.resume_url || "",
            }));
          }
          
          const { data: studentSkills } = await getStudentSkills(user.id);
          if (studentSkills) {
            setSkills(studentSkills.map((s: any) => s.skills?.skill_name || "").filter(Boolean));
          }
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async () => {
    if (!userId) return;
    setIsSaving(true);
    try {
      const { error } = await updateStudentProfile(userId, {
        full_name: profile.name,
        bio: profile.bio,
        university: profile.university,
        major: profile.major,
        graduation_year: profile.graduationYear ? parseInt(profile.graduationYear) : null,
        github_url: profile.github,
        linkedin_url: profile.linkedin,
        portfolio_url: profile.portfolio,
      });
      if (error) {
        console.error("Error saving profile:", error);
        alert("Failed to save profile");
      } else {
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout role="student">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="student">
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-secondary">My Profile</h1>
            <p className="text-secondary/60">Manage your profile information</p>
          </div>
          <Button
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            variant={isEditing ? "primary" : "secondary"}
            className="flex items-center gap-2"
            disabled={isSaving}
          >
            {isEditing ? (
              <>
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isSaving ? "Saving..." : "Save Changes"}
              </>
            ) : (
              <>
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </>
            )}
          </Button>
        </div>

        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard className="p-6">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="relative">
                <Avatar fallback={profile.name} size="xl" />
                {isEditing && (
                  <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white">
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex-1 space-y-4">
                {isEditing ? (
                  <Input
                    label="Full Name"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  />
                ) : (
                  <div>
                    <h2 className="text-xl font-bold text-secondary">{profile.name}</h2>
                    <p className="text-secondary/60">{profile.major} @ {profile.university}</p>
                    <p className="text-secondary/40 text-sm">Class of {profile.graduationYear}</p>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Contact & Education */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">Contact & Education</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {isEditing ? (
                <>
                  <Input
                    label="Email"
                    leftIcon={<Mail className="w-4 h-4" />}
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    disabled
                  />
                  <Input
                    label="University"
                    leftIcon={<GraduationCap className="w-4 h-4" />}
                    value={profile.university}
                    onChange={(e) => setProfile({ ...profile, university: e.target.value })}
                  />
                  <Input
                    label="Major"
                    value={profile.major}
                    onChange={(e) => setProfile({ ...profile, major: e.target.value })}
                  />
                  <Input
                    label="Graduation Year"
                    type="number"
                    value={profile.graduationYear}
                    onChange={(e) => setProfile({ ...profile, graduationYear: e.target.value })}
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Mail className="w-5 h-5 text-accent" />
                    <span>{profile.email || "Not set"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <GraduationCap className="w-5 h-5 text-accent" />
                    <span>{profile.university || "Not set"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <span className="text-secondary/60">Major:</span>
                    <span>{profile.major || "Not set"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <span className="text-secondary/60">Class of:</span>
                    <span>{profile.graduationYear || "Not set"}</span>
                  </div>
                </>
              )}
            </div>
          </GlassCard>
        </motion.div>

        {/* Social Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">Social Links</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {isEditing ? (
                <>
                  <Input
                    label="GitHub"
                    leftIcon={<Github className="w-4 h-4" />}
                    value={profile.github}
                    onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                  />
                  <Input
                    label="LinkedIn"
                    leftIcon={<Linkedin className="w-4 h-4" />}
                    value={profile.linkedin}
                    onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                  />
                  <Input
                    label="Portfolio"
                    leftIcon={<Globe className="w-4 h-4" />}
                    value={profile.portfolio}
                    onChange={(e) => setProfile({ ...profile, portfolio: e.target.value })}
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Github className="w-5 h-5 text-accent" />
                    <span>github.com/{profile.github}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Linkedin className="w-5 h-5 text-accent" />
                    <span>linkedin.com/in/{profile.linkedin}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Globe className="w-5 h-5 text-accent" />
                    <span>{profile.portfolio}</span>
                  </div>
                </>
              )}
            </div>
          </GlassCard>
        </motion.div>

        {/* Bio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">About Me</h3>
            {isEditing ? (
              <Textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="min-h-[150px]"
              />
            ) : (
              <p className="text-secondary/80 leading-relaxed">{profile.bio}</p>
            )}
          </GlassCard>
        </motion.div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Badge key={skill} variant="info" className="text-sm">
                  {skill}
                </Badge>
              ))}
              {isEditing && (
                <Button variant="secondary" size="sm" className="text-sm">
                  + Add Skill
                </Button>
              )}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
