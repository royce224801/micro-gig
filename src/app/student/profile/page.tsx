"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, MapPin, Edit2, Save, Github, Linkedin, Globe } from "lucide-react";
import { GlassCard, Button, Input, Textarea, Avatar, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";

export default function StudentProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+1 (555) 987-6543",
    location: "New York, NY",
    bio: "Passionate software engineering student with a focus on full-stack development. I love building products that make a difference and am always eager to learn new technologies.",
    university: "MIT",
    major: "Computer Science",
    graduationYear: "2027",
    github: "johndoe",
    linkedin: "johndoe",
    portfolio: "johndoe.dev",
  });

  const skills = ["React", "TypeScript", "Node.js", "Python", "SQL", "Figma", "Git"];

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
                    <MapPin className="w-5 h-5 text-accent" />
                    <span>{profile.location}</span>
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
