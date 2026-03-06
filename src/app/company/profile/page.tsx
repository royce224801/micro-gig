"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Building2, Mail, Phone, Globe, MapPin, Edit2, Save } from "lucide-react";
import { GlassCard, Button, Input, Textarea, Avatar } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";

export default function CompanyProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    companyName: "Tech Solutions Inc.",
    email: "contact@techsolutions.com",
    phone: "+1 (555) 123-4567",
    website: "https://techsolutions.com",
    location: "San Francisco, CA",
    description: "We are a leading technology company focused on building innovative solutions for businesses worldwide. Our team is passionate about creating impactful products that solve real-world problems.",
    industry: "Technology",
    size: "50-100 employees",
  });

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
            onClick={() => setIsEditing(!isEditing)}
            variant={isEditing ? "primary" : "secondary"}
            className="flex items-center gap-2"
          >
            {isEditing ? (
              <>
                <Save className="w-4 h-4" />
                Save Changes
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
                    <p className="text-secondary/60">{profile.industry} • {profile.size}</p>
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
                  />
                  <Input
                    label="Phone"
                    leftIcon={<Phone className="w-4 h-4" />}
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                  <Input
                    label="Website"
                    leftIcon={<Globe className="w-4 h-4" />}
                    value={profile.website}
                    onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                  />
                  <Input
                    label="Location"
                    leftIcon={<MapPin className="w-4 h-4" />}
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Mail className="w-5 h-5 text-accent" />
                    <span>{profile.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Phone className="w-5 h-5 text-accent" />
                    <span>{profile.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <Globe className="w-5 h-5 text-accent" />
                    <span>{profile.website}</span>
                  </div>
                  <div className="flex items-center gap-3 text-secondary/80">
                    <MapPin className="w-5 h-5 text-accent" />
                    <span>{profile.location}</span>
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
