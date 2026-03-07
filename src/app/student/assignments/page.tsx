"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ClipboardList, CheckCircle, Clock, UploadCloud, ExternalLink, Loader2 } from "lucide-react";
import { GlassCard, Button, Input, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  getCurrentUser,
  getStudentProfile,
  getApplications,
  getProgressByApplication,
  submitAssignmentRepo,
} from "@/lib/dbActions";
import { supabase } from "@/lib/supabase";

interface ProgressItem {
  id: string;
  status: string;
  is_approved: boolean;
  repo_url: string | null;
  updated_at: string;
  assignments: {
    id: string;
    title: string;
    description: string;
    deadline: string | null;
  };
}

interface AcceptedApp {
  id: string;
  internshipTitle: string;
  progress: ProgressItem[];
}

const statusVariant = (status: string): "default" | "info" | "success" | "error" | "warning" => {
  if (status === "approved") return "success";
  if (status === "under_review") return "info";
  if (status === "in_progress") return "warning";
  return "default";
};

export default function StudentAssignments() {
  const [acceptedApps, setAcceptedApps] = useState<AcceptedApp[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [repoInputs, setRepoInputs] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [trustScore, setTrustScore] = useState<number | null>(null);
  const [totalCompleted, setTotalCompleted] = useState<number>(0);
  const [userId, setUserId] = useState<string | null>(null);

  const fetchTrustScore = async (uid: string) => {
    const { data } = await (supabase as any)
      .from("trust_scores")
      .select("score, total_completed")
      .eq("user_id", uid)
      .single();
    if (data) {
      setTrustScore(data.score);
      setTotalCompleted(data.total_completed || 0);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const { data: user } = await getCurrentUser();
      if (!user) { setIsLoading(false); return; }
      setUserId(user.id);
      fetchTrustScore(user.id);

      const { data: profile } = await getStudentProfile(user.id);
      if (!profile) { setIsLoading(false); return; }

      const { data: apps } = await getApplications(profile.id);
      const accepted = (apps || []).filter((a: any) => a.status === "accepted");

      const results = await Promise.all(
        accepted.map(async (app: any) => {
          const { data: progress } = await getProgressByApplication(app.id);
          return {
            id: app.id,
            internshipTitle: app.micro_internships?.title || "Internship",
            progress: progress || [],
          };
        })
      );

      setAcceptedApps(results.filter(r => r.progress.length > 0));
      setIsLoading(false);
    };
    fetchData();
  }, []);

  // Poll for trust score updates every 8 seconds
  useEffect(() => {
    if (!userId) return;
    const interval = setInterval(() => fetchTrustScore(userId), 8000);
    return () => clearInterval(interval);
  }, [userId]);

  const handleSubmit = async (trackerId: string) => {
    const repoUrl = repoInputs[trackerId]?.trim();
    if (!repoUrl) return;
    setSubmitting(trackerId);
    const { error } = await submitAssignmentRepo(trackerId, repoUrl);
    if (error) {
      alert("Failed to submit: " + error);
    } else {
      setAcceptedApps(prev =>
        prev.map(app => ({
          ...app,
          progress: app.progress.map(p =>
            p.id === trackerId ? { ...p, status: "under_review", repo_url: repoUrl } : p
          ),
        }))
      );
      setRepoInputs(prev => { const n = { ...prev }; delete n[trackerId]; return n; });
    }
    setSubmitting(null);
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-secondary">My Assignments</h1>
            <p className="text-secondary/60">Track and submit your internship tasks</p>
          </div>
          {trustScore !== null && (
            <GlassCard className="px-4 py-2 flex items-center gap-3 shrink-0">
              <div className="text-center">
                <p className="text-xs text-secondary/50">Trust Score</p>
                <p className="text-2xl font-bold text-accent">{trustScore}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-secondary/50">Completed</p>
                <p className="text-2xl font-bold text-secondary">{totalCompleted}</p>
              </div>
            </GlassCard>
          )}
        </div>

        {isLoading ? (
          <p className="text-secondary/60 text-center py-12">Loading assignments...</p>
        ) : acceptedApps.length === 0 ? (
          <GlassCard className="p-10 text-center">
            <ClipboardList className="w-12 h-12 text-secondary/30 mx-auto mb-3" />
            <p className="text-secondary/60">No assignments yet. Apply to internships and wait for acceptance.</p>
          </GlassCard>
        ) : (
          acceptedApps.map((app) => (
            <motion.div key={app.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <GlassCard className="p-6">
                <h2 className="text-lg font-semibold text-secondary mb-4 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-accent" />
                  {app.internshipTitle}
                </h2>
                <div className="space-y-4">
                  {app.progress.map((item) => (
                    <div key={item.id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex flex-col sm:flex-row justify-between gap-2 mb-2">
                        <div>
                          <p className="font-medium text-secondary">{item.assignments?.title}</p>
                          <p className="text-sm text-secondary/50">{item.assignments?.description}</p>
                          {item.assignments?.deadline && (
                            <p className="text-xs text-accent mt-1 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Due: {new Date(item.assignments.deadline).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <div className="flex items-start gap-2 shrink-0">
                          {item.is_approved && (
                            <Badge variant="success" className="flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> Approved
                            </Badge>
                          )}
                          <Badge variant={statusVariant(item.status)}>
                            {item.status.replace("_", " ")}
                          </Badge>
                        </div>
                      </div>

                      {/* Show submitted repo link */}
                      {item.repo_url && (
                        <a
                          href={item.repo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-accent hover:underline mt-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {item.repo_url}
                        </a>
                      )}

                      {/* Submit repo form (only if not yet submitted or completed) */}
                      {item.status !== "under_review" && item.status !== "approved" && (
                        <div className="flex gap-2 mt-3">
                          <Input
                            placeholder="https://github.com/your/repo"
                            value={repoInputs[item.id] || ""}
                            onChange={(e) => setRepoInputs(prev => ({ ...prev, [item.id]: e.target.value }))}
                            className="flex-1 text-sm"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleSubmit(item.id)}
                            disabled={submitting === item.id || !repoInputs[item.id]?.trim()}
                            className="flex items-center gap-1 shrink-0"
                          >
                            {submitting === item.id
                              ? <Loader2 className="w-4 h-4 animate-spin" />
                              : <><UploadCloud className="w-4 h-4" /> Submit</>}
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </GlassCard>
            </motion.div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
