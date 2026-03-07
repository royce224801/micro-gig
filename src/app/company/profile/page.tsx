"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Building2, Mail, Globe, Edit2, Save, Loader2 } from "lucide-react";
import { GlassCard, Button, Input, Textarea, Avatar } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getCurrentUser, getCompanyProfile, updateCompanyProfile } from "@/lib/dbActions";

export default function CompanyProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    companyName: "",
    email: "",
    website: "",
    description: "",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data: user } = await getCurrentUser();
        if (user) {
          setUserId(user.id);
          setProfile((prev) => ({ ...prev, email: user.email || "" }));
          
          const { data: companyProfile } = await getCompanyProfile(user.id);
          if (companyProfile) {
            setProfile((prev) => ({
              ...prev,
              companyName: companyProfile.company_name || "",
              description: companyProfile.description || "",
              website: companyProfile.website || "",
            }));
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
      const { error } = await updateCompanyProfile(userId, {
        company_name: profile.companyName,
        description: profile.description,
        website: profile.website,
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
      <DashboardLayout role="company">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="company">
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-secondary">Company Profile</h1>
            <p className="text-secondary/60">Manage your company information</p>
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
                <Avatar fallback={profile.companyName} size="xl" />
                {isEditing && (
                  <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white">
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex-1 space-y-4">
                {isEditing ? (
                  <Input
                    label="Company Name"
                    value={profile.companyName}
                    onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                  />
                ) : (
                  <div>
                    <h2 className="text-xl font-bold text-secondary">{profile.companyName}</h2>
                    <p className="text-secondary/60">{profile.website || "No website set"}</p>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Contact Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">Contact Information</h3>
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
                    label="Website"
                    leftIcon={<Globe className="w-4 h-4" />}
                    value={profile.website}
                    onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Mail className="w-5 h-5 text-accent" />
                    <span>{profile.email || "Not set"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Globe className="w-5 h-5 text-accent" />
                    <span>{profile.website || "Not set"}</span>
                  </div>
                </>
              )}
            </div>
          </GlassCard>
        </motion.div>

        {/* About */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard className="p-6">
            <h3 className="text-lg font-semibold text-secondary mb-4">About Company</h3>
            {isEditing ? (
              <Textarea
                value={profile.description}
                onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                className="min-h-[150px]"
              />
            ) : (
              <p className="text-secondary/80 leading-relaxed">{profile.description}</p>
            )}
          </GlassCard>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
