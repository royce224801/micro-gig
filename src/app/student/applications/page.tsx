"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ClipboardCheck, Filter, Eye, Clock, CheckCircle, XCircle } from "lucide-react";
import { GlassCard, Button, Badge, Avatar } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { supabase } from "@/lib/supabase";

interface Application {
  id: string;
  gigTitle: string;
  company: string;
  status: string;
  appliedDate: string;
  responseDate: string | null;
}

export default function StudentApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        // Get student profile
        const { data: profile } = await supabase
          .from("student_profiles")
          .select("id")
          .eq("user_id", user.id)
          .single();

        if (!profile) {
          setIsLoading(false);
          return;
        }

        // Fetch applications
        const { data: apps, error } = await supabase
          .from("applications")
          .select(`
            *,
            micro_internships (
              title,
              company_profiles (company_name)
            )
          `)
          .eq("student_id", (profile as any).id)
          .order("applied_at", { ascending: false });

        if (error) {
          console.error("Error fetching applications:", error);
          setIsLoading(false);
          return;
        }

        if (apps) {
          const formattedApps = apps.map((app: any) => ({
            id: app.id,
            gigTitle: app.micro_internships?.title || "Unknown Gig",
            company: app.micro_internships?.company_profiles?.company_name || "Unknown Company",
            status: app.status || "pending",
            appliedDate: new Date(app.applied_at || app.created_at).toLocaleDateString(),
            responseDate: app.updated_at !== app.applied_at 
              ? new Date(app.updated_at).toLocaleDateString() 
              : null,
          }));
          setApplications(formattedApps);
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "accepted":
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-400" />;
      case "pending":
      case "in_review":
        return <Clock className="w-5 h-5 text-yellow-400" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge variant="success">Accepted</Badge>;
      case "rejected":
        return <Badge variant="error">Rejected</Badge>;
      case "pending":
        return <Badge variant="default">Pending</Badge>;
      case "in_review":
        return <Badge variant="info">In Review</Badge>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary">My Applications</h1>
            <p className="text-secondary/60">Track your gig applications</p>
          </div>
          <Button variant="secondary" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total", value: applications.length, color: "text-secondary" },
            { label: "Accepted", value: applications.filter((a) => a.status === "accepted").length, color: "text-green-400" },
            { label: "Pending", value: applications.filter((a) => a.status === "pending" || a.status === "in_review").length, color: "text-yellow-400" },
            { label: "Rejected", value: applications.filter((a) => a.status === "rejected").length, color: "text-red-400" },
          ].map((stat) => (
            <GlassCard key={stat.label} className="p-4 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-secondary/60">{stat.label}</p>
            </GlassCard>
          ))}
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {isLoading ? (
            <GlassCard className="p-6 text-center">
              <p className="text-secondary/60">Loading applications...</p>
            </GlassCard>
          ) : applications.length === 0 ? (
            <GlassCard className="p-6 text-center">
              <p className="text-secondary/60">No applications yet. Start applying to gigs!</p>
            </GlassCard>
          ) : (
            applications.map((app, index) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex items-start gap-4">
                    {getStatusIcon(app.status)}
                    <div>
                      <h3 className="font-semibold text-secondary">{app.gigTitle}</h3>
                      <p className="text-sm text-secondary/60">{app.company}</p>
                      <p className="text-sm text-secondary/40 mt-1">
                        Applied: {app.appliedDate}
                        {app.responseDate && ` • Response: ${app.responseDate}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(app.status)}
                    <Button variant="secondary" size="sm" className="flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      View
                    </Button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
