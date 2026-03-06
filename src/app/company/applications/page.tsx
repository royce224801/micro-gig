"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Check, X, Eye, Filter } from "lucide-react";
import { GlassCard, Button, Avatar, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";

export default function CompanyApplications() {
  // Mock data for display
  const applications = [
    {
      id: 1,
      studentName: "John Doe",
      studentAvatar: null,
      project: "Website Redesign",
      status: "pending",
      appliedDate: "Mar 1, 2026",
      matchScore: 92,
    },
    {
      id: 2,
      studentName: "Jane Smith",
      studentAvatar: null,
      project: "Mobile App Development",
      status: "accepted",
      appliedDate: "Feb 28, 2026",
      matchScore: 88,
    },
    {
      id: 3,
      studentName: "Alex Johnson",
      studentAvatar: null,
      project: "Data Analysis Project",
      status: "rejected",
      appliedDate: "Feb 25, 2026",
      matchScore: 75,
    },
  ];

  return (
    <DashboardLayout role="company">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary">Applications</h1>
            <p className="text-secondary/60">Review student applications for your projects</p>
          </div>
          <Button variant="secondary" className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {applications.map((app) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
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
                  <div className="flex items-center gap-3">
                    <Badge variant="info">{app.matchScore}% Match</Badge>
                    <Badge
                      variant={
                        app.status === "accepted"
                          ? "success"
                          : app.status === "rejected"
                          ? "error"
                          : "default"
                      }
                    >
                      {app.status}
                    </Badge>
                  </div>
                </div>
                {app.status === "pending" && (
                  <div className="flex gap-2 mt-4 pt-4 border-t border-glass-border">
                    <Button size="sm" className="flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      View Profile
                    </Button>
                    <Button size="sm" variant="secondary" className="flex items-center gap-2 text-green-400 border-green-400/30">
                      <Check className="w-4 h-4" />
                      Accept
                    </Button>
                    <Button size="sm" variant="secondary" className="flex items-center gap-2 text-red-400 border-red-400/30">
                      <X className="w-4 h-4" />
                      Reject
                    </Button>
                  </div>
                )}
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
