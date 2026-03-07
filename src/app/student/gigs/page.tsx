"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Briefcase, Search, Filter, MapPin, Clock, DollarSign, Loader2, Check } from "lucide-react";
import { GlassCard, Button, Input, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { supabase, getMatchScore } from "@/lib/supabase";
import { applyToInternship } from "@/lib/dbActions";

interface Gig {
  id: string;
  title: string;
  company: string;
  location: string;
  duration: string;
  pay: string;
  skills: string[];
  matchScore: number;
}

export default function BrowseGigs() {
  const [searchQuery, setSearchQuery] = useState("");
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [appliedGigs, setAppliedGigs] = useState<Set<string>>(new Set());
  const [applyingTo, setApplyingTo] = useState<string | null>(null);

  useEffect(() => {
    const fetchGigs = async () => {
      try {
        // Get current user and student profile
        const { data: { user } } = await supabase.auth.getUser();
        let profileId: string | null = null;
        
        if (user) {
          const { data: profile } = await supabase
            .from("student_profiles")
            .select("id")
            .eq("user_id", user.id)
            .single();
          if (profile) {
            profileId = (profile as any).id;
            setStudentId((profile as any).id);
          }

          // Fetch existing applications
          if (profileId) {
            const { data: applications } = await supabase
              .from("applications")
              .select("internship_id")
              .eq("student_id", profileId);
            if (applications) {
              setAppliedGigs(new Set(applications.map((a: any) => a.internship_id)));
            }
          }
        }

        // Fetch gigs
        const { data: internships, error } = await supabase
          .from("micro_internships")
          .select(`
            *,
            company_profiles (company_name)
          `)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error fetching gigs:", error);
          return;
        }

        if (internships) {
          const gigsWithScores = await Promise.all(
            internships.map(async (internship: any) => {
              let matchScore = 75; // Default
              if (profileId) {
                matchScore = await getMatchScore(profileId, internship.id);
              }
              return {
                id: internship.id,
                title: internship.title,
                company: internship.company_profiles?.company_name || "Company",
                location: "Remote",
                duration: internship.duration || "1 Week",
                pay: `₹${internship.stipend || 0}`,
                skills: [], // Could fetch from internship_skills
                matchScore,
              };
            })
          );
          setGigs(gigsWithScores);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGigs();
  }, []);

  const handleApply = async (gigId: string) => {
    if (!studentId) {
      alert("Please complete your profile first");
      return;
    }
    setApplyingTo(gigId);
    const { error } = await applyToInternship(gigId, studentId);
    if (error) {
      alert("Failed to apply: " + error);
    } else {
      setAppliedGigs(prev => new Set(Array.from(prev).concat(gigId)));
    }
    setApplyingTo(null);
  };

  const filteredGigs = gigs.filter(gig =>
    gig.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    gig.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-secondary">Browse Gigs</h1>
          <p className="text-secondary/60">Find micro-internships that match your skills</p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search gigs, skills, companies..."
              leftIcon={<Search className="w-4 h-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="secondary" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Gigs Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {isLoading ? (
            <p className="text-secondary/60 col-span-2 text-center py-8">Loading gigs...</p>
          ) : filteredGigs.length === 0 ? (
            <p className="text-secondary/60 col-span-2 text-center py-8">No gigs found</p>
          ) : (
            filteredGigs.map((gig, index) => (
            <motion.div
              key={gig.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-6 h-full hover:border-accent/50 transition-colors cursor-pointer">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-secondary">{gig.title}</h3>
                      <p className="text-sm text-secondary/60">{gig.company}</p>
                    </div>
                  </div>
                  <Badge variant="info">{gig.matchScore}% Match</Badge>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-secondary/60">
                    <MapPin className="w-4 h-4" />
                    <span>{gig.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-secondary/60">
                    <Clock className="w-4 h-4" />
                    <span>{gig.duration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-secondary/60">
                    <DollarSign className="w-4 h-4" />
                    <span>{gig.pay}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {gig.skills.map((skill) => (
                    <Badge key={skill} variant="default" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>

                <Button 
                  className="w-full"
                  onClick={() => handleApply(gig.id)}
                  disabled={appliedGigs.has(gig.id) || applyingTo === gig.id}
                  variant={appliedGigs.has(gig.id) ? "secondary" : "primary"}
                >
                  {applyingTo === gig.id ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Applying...</>
                  ) : appliedGigs.has(gig.id) ? (
                    <><Check className="w-4 h-4 mr-2" />Applied</>
                  ) : (
                    "Apply Now"
                  )}
                </Button>
              </GlassCard>
            </motion.div>
          ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
