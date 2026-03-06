"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Plus, Search, Filter } from "lucide-react";
import { GlassCard, Button, Input, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";

export default function CompanyProjects() {
  const [searchQuery, setSearchQuery] = useState("");

  // Mock data for display
  const projects = [
    {
      id: 1,
      title: "Website Redesign",
      status: "active",
      applicants: 12,
      budget: "$500",
      deadline: "Mar 15, 2026",
    },
    {
      id: 2,
      title: "Mobile App Development",
      status: "active",
      applicants: 8,
      budget: "$1,200",
      deadline: "Apr 1, 2026",
    },
    {
      id: 3,
      title: "Data Analysis Project",
      status: "completed",
      applicants: 5,
      budget: "$300",
      deadline: "Feb 28, 2026",
    },
  ];

  return (
    <DashboardLayout role="company">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary">My Projects</h1>
            <p className="text-secondary/60">Manage your micro-internship projects</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Project
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search projects..."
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

        {/* Projects Grid */}
        <div className="grid gap-4">
          {projects.map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GlassCard className="p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-secondary">{project.title}</h3>
                      <p className="text-sm text-secondary/60">
                        {project.applicants} applicants • Budget: {project.budget}
                      </p>
                      <p className="text-sm text-secondary/40">Deadline: {project.deadline}</p>
                    </div>
                  </div>
                  <Badge variant={project.status === "active" ? "success" : "default"}>
                    {project.status}
                  </Badge>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
