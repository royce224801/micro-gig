"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Check, X, Eye, ExternalLink, ShieldCheck, Loader2 } from "lucide-react";
import { GlassCard, Button, Avatar, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  getCurrentUser, getCompanyProfile, getApplicationsByCompany,
  updateApplicationStatus, acceptStudentAndCreateProgress,
  getProgressByCompany, verifyAssignment,
} from "@/lib/dbActions";

interface Application {
  id: string;
  internshipId: string;
  studentName: string;
  studentId: string;
  project: string;
  status: string;
  appliedDate: string;
}

interface Submission {
  id: string;
  studentName: string;
  internshipTitle: string;
  assignmentTitle: string;
  repo_url: string;
  is_approved: boolean;
}

export default function CompanyApplications() {
  const [tab, setTab] = useState<"applications" | "submissions">("applications");
  const [applications, setApplications] = useState<Application[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      const { data: user } = await getCurrentUser();
      if (!user) { setIsLoading(false); return; }

      const { data: profile } = await getCompanyProfile(user.id);
      if (profile) {
        // Fetch applications
        const { data: apps } = await getApplicationsByCompany(profile.id);
        if (apps) {
          setApplications(apps.map((app: any) => ({
            id: app.id,
            internshipId: app.micro_internships?.id || "",
            studentName: app.student_profiles?.full_name || "Student",
            studentId: app.student_id,
            project: app.micro_internships?.title || "Project",
            status: app.status || "pending",
            appliedDate: new Date(app.applied_at).toLocaleDateString(),
          })));
        }

        // Fetch submitted assignments
        const { data: progress } = await getProgressByCompany(profile.id);
        if (progress) {
          setSubmissions(progress.map((p: any) => ({
            id: p.id,
            studentName: p.applications?.student_profiles?.full_name || "Student",
            internshipTitle: p.assignments?.internship_title || "",
            assignmentTitle: p.assignments?.title || "Assignment",
            repo_url: p.repo_url || "",
            is_approved: p.is_approved || false,
          })));
        }
      }
      setIsLoading(false);
    };
    fetchAll();
  }, []);

  const handleUpdateStatus = async (appId: string, newStatus: "pending" | "accepted" | "rejected" | "completed", internshipId?: string) => {
    setProcessingId(appId);
    let error: string | null = null;
    if (newStatus === "accepted" && internshipId) {
      const result = await acceptStudentAndCreateProgress(appId, internshipId);
      error = result.error;
    } else {
      const result = await updateApplicationStatus(appId, newStatus);
      error = result.error;
    }
    if (error) {
      alert("Failed to update: " + error);
    } else {
      setApplications(prev => prev.map(app =>
        app.id === appId ? { ...app, status: newStatus } : app
      ));
    }
    setProcessingId(null);
  };

  const handleVerify = async (trackerId: string) => {
    setProcessingId(trackerId);
    const { error } = await verifyAssignment(trackerId);
    if (error) {
      alert("Failed to verify: " + error);
    } else {
      setSubmissions(prev => prev.map(s =>
        s.id === trackerId ? { ...s, is_approved: true } : s
      ));
    }
    setProcessingId(null);
  };

  return (
    <DashboardLayout role="company">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Applications</h1>
          <p className="text-secondary/60">Review applications and verify submitted work</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 pb-0">
          {(["applications", "submissions"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                tab === t
                  ? "border-accent text-accent"
                  : "border-transparent text-secondary/50 hover:text-secondary"
              }`}
            >
              {t}
              {t === "submissions" && submissions.filter(s => !s.is_approved).length > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-xs rounded-full bg-accent text-white">
                  {submissions.filter(s => !s.is_approved).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {isLoading ? (
          <p className="text-secondary/60 text-center py-8">Loading...</p>
        ) : tab === "applications" ? (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <p className="text-secondary/60 text-center py-8">No applications yet</p>
            ) : (
              applications.map((app) => (
                <motion.div key={app.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <GlassCard className="p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div className="flex items-center gap-4">
                        <Avatar fallback={app.studentName} size="lg" />
                        <div>
                          <h3 className="font-semibold text-secondary">{app.studentName}</h3>
                          <p className="text-sm text-secondary/60">Applied for: {app.project}</p>
                          <p className="text-sm text-secondary/40">{app.appliedDate}</p>
                        </div>
                      </div>
                      <Badge
                        variant={app.status === "accepted" ? "success" : app.status === "rejected" ? "error" : "default"}
                      >
                        {app.status}
                      </Badge>
                    </div>
                    {app.status === "pending" && (
                      <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="flex items-center gap-2 text-green-400 border-green-400/30"
                          onClick={() => handleUpdateStatus(app.id, "accepted", app.internshipId)}
                          disabled={processingId === app.id}
                        >
                          {processingId === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="flex items-center gap-2 text-red-400 border-red-400/30"
                          onClick={() => handleUpdateStatus(app.id, "rejected")}
                          disabled={processingId === app.id}
                        >
                          {processingId === app.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                          Reject
                        </Button>
                      </div>
                    )}
                  </GlassCard>
                </motion.div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.length === 0 ? (
              <p className="text-secondary/60 text-center py-8">No submissions yet</p>
            ) : (
              submissions.map((sub) => (
                <motion.div key={sub.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <GlassCard className="p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div>
                        <p className="font-semibold text-secondary">{sub.studentName}</p>
                        <p className="text-sm text-secondary/60">{sub.assignmentTitle}</p>
                        {sub.repo_url && (
                          <a
                            href={sub.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-accent hover:underline mt-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {sub.repo_url}
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {sub.is_approved ? (
                          <Badge variant="success" className="flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Verified
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => handleVerify(sub.id)}
                            disabled={processingId === sub.id}
                          >
                            {processingId === sub.id
                              ? <Loader2 className="w-4 h-4 animate-spin" />
                              : <><ShieldCheck className="w-4 h-4" /> Verify</>}
                          </Button>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
