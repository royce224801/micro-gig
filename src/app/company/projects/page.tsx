"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, Plus, Search, X, Loader2, ClipboardList, ChevronDown, ChevronUp } from "lucide-react";
import { GlassCard, Button, Input, Badge } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  getCurrentUser,
  getCompanyProfile,
  getInternshipsByCompany,
  createInternship,
  createAssignment,
  getAssignmentsByInternship,
} from "@/lib/dbActions";

interface Assignment {
  id: string;
  title: string;
  description: string;
  deadline: string | null;
}

interface Project {
  id: string;
  title: string;
  description: string;
  stipend: number;
  duration: string;
  assignments: Assignment[];
  expanded: boolean;
}

export default function CompanyProjects() {
  const [searchQuery, setSearchQuery] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [companyId, setCompanyId] = useState<string | null>(null);

  // Create internship modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newProject, setNewProject] = useState({ title: "", description: "", duration: "1 Week", stipend: 0 });

  // Add assignment modal
  const [showAssignModal, setShowAssignModal] = useState<string | null>(null);
  const [isAddingAssignment, setIsAddingAssignment] = useState(false);
  const [newAssignment, setNewAssignment] = useState({ title: "", description: "", deadline: "" });

  useEffect(() => {
    const fetchProjects = async () => {
      const { data: user } = await getCurrentUser();
      if (!user) { setIsLoading(false); return; }

      const { data: profile } = await getCompanyProfile(user.id);
      if (profile) {
        setCompanyId(profile.id);
        const { data: internships } = await getInternshipsByCompany(profile.id);
        if (internships) {
          const projectsWithAssignments = await Promise.all(
            internships.map(async (i: any) => {
              const { data: assignments } = await getAssignmentsByInternship(i.id);
              return {
                id: i.id,
                title: i.title,
                description: i.description,
                stipend: i.stipend || 0,
                duration: i.duration || "1 Week",
                assignments: assignments || [],
                expanded: false,
              };
            })
          );
          setProjects(projectsWithAssignments);
        }
      }
      setIsLoading(false);
    };
    fetchProjects();
  }, []);

  const handleCreateProject = async () => {
    if (!companyId || !newProject.title) return;
    setIsCreating(true);
    const { data, error } = await createInternship({
      company_id: companyId,
      title: newProject.title,
      description: newProject.description,
      duration: newProject.duration,
      stipend: newProject.stipend,
    });
    if (error) {
      alert("Failed to create internship: " + error);
    } else if (data) {
      setProjects(prev => [{
        id: data.id, title: data.title, description: data.description,
        stipend: data.stipend || 0, duration: data.duration || "1 Week",
        assignments: [], expanded: true,
      }, ...prev]);
      setShowCreateModal(false);
      setNewProject({ title: "", description: "", duration: "1 Week", stipend: 0 });
      setShowAssignModal(data.id); // immediately open assignment creation
    }
    setIsCreating(false);
  };

  const handleAddAssignment = async () => {
    if (!showAssignModal || !newAssignment.title) return;
    setIsAddingAssignment(true);
    const { data, error } = await createAssignment({
      internship_id: showAssignModal,
      title: newAssignment.title,
      description: newAssignment.description,
      deadline: newAssignment.deadline || undefined,
    });
    if (error) {
      alert("Failed to add assignment: " + error);
    } else if (data) {
      setProjects(prev => prev.map(p =>
        p.id === showAssignModal
          ? { ...p, assignments: [...p.assignments, { id: data.id, title: data.title, description: data.description, deadline: data.deadline }] }
          : p
      ));
      setNewAssignment({ title: "", description: "", deadline: "" });
    }
    setIsAddingAssignment(false);
  };

  const filteredProjects = projects.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout role="company">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-secondary">My Projects</h1>
            <p className="text-secondary/60">Manage internships and assignments</p>
          </div>
          <Button className="flex items-center gap-2" onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4" />
            Post Internship
          </Button>
        </div>

        <Input
          placeholder="Search projects..."
          leftIcon={<Search className="w-4 h-4" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="grid gap-4">
          {isLoading ? (
            <p className="text-secondary/60 text-center py-8">Loading projects...</p>
          ) : filteredProjects.length === 0 ? (
            <p className="text-secondary/60 text-center py-8">No projects yet. Post your first internship!</p>
          ) : (
            filteredProjects.map((project) => (
              <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <GlassCard className="p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center shrink-0">
                        <Briefcase className="w-6 h-6 text-accent" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-secondary">{project.title}</h3>
                        <p className="text-sm text-secondary/60">{project.description}</p>
                        <p className="text-sm text-secondary/40 mt-1">
                          {project.duration} • ₹{project.stipend} • {project.assignments.length} assignment{project.assignments.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button size="sm" variant="secondary" className="flex items-center gap-1" onClick={() => setShowAssignModal(project.id)}>
                        <Plus className="w-3 h-3" /> Assignment
                      </Button>
                      <button onClick={() => setProjects(prev => prev.map(p => p.id === project.id ? { ...p, expanded: !p.expanded } : p))} className="text-secondary/60 hover:text-secondary p-1">
                        {project.expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                  <AnimatePresence>
                    {project.expanded && project.assignments.length > 0 && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 pt-4 border-t border-white/10 space-y-2">
                        <p className="text-sm font-medium text-secondary/60 flex items-center gap-2 mb-2">
                          <ClipboardList className="w-4 h-4" /> Assignments
                        </p>
                        {project.assignments.map((a) => (
                          <div key={a.id} className="flex justify-between items-start p-3 rounded-lg bg-white/5">
                            <div>
                              <p className="text-sm font-medium text-secondary">{a.title}</p>
                              <p className="text-xs text-secondary/50">{a.description}</p>
                              {a.deadline && <p className="text-xs text-accent mt-1">Due: {new Date(a.deadline).toLocaleDateString()}</p>}
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlassCard>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Post Internship Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <GlassCard className="p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-secondary">Post New Internship</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-secondary/60 hover:text-secondary"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              <Input placeholder="Title" value={newProject.title} onChange={(e) => setNewProject(p => ({ ...p, title: e.target.value }))} />
              <textarea className="w-full p-3 bg-white/5 border border-white/10 rounded-lg text-secondary placeholder:text-secondary/40 resize-none text-sm" placeholder="Description" rows={3} value={newProject.description} onChange={(e) => setNewProject(p => ({ ...p, description: e.target.value }))} />
              <Input placeholder="Duration (e.g. 2 Weeks)" value={newProject.duration} onChange={(e) => setNewProject(p => ({ ...p, duration: e.target.value }))} />
              <Input type="number" placeholder="Stipend (₹)" value={newProject.stipend || ""} onChange={(e) => setNewProject(p => ({ ...p, stipend: parseInt(e.target.value) || 0 }))} />
              <Button className="w-full" onClick={handleCreateProject} disabled={isCreating || !newProject.title}>
                {isCreating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Create & Add Assignments →"}
              </Button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Add Assignment Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <GlassCard className="p-6 w-full max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-secondary">Add Assignment</h2>
              <button onClick={() => setShowAssignModal(null)} className="text-secondary/60 hover:text-secondary"><X className="w-5 h-5" /></button>
            </div>
            {(() => {
              const proj = projects.find(p => p.id === showAssignModal);
              return proj && proj.assignments.length > 0 ? (
                <div className="mb-4 space-y-1">
                  <p className="text-xs font-medium text-secondary/40 uppercase tracking-wider mb-2">Added so far</p>
                  {proj.assignments.map(a => (
                    <div key={a.id} className="p-2 rounded bg-white/5 text-sm text-secondary flex items-center gap-2">
                      <ClipboardList className="w-3 h-3 text-accent shrink-0" />{a.title}
                    </div>
                  ))}
                </div>
              ) : null;
            })()}
            <div className="space-y-3">
              <Input placeholder="Assignment Title" value={newAssignment.title} onChange={(e) => setNewAssignment(p => ({ ...p, title: e.target.value }))} />
              <textarea className="w-full p-3 bg-white/5 border border-white/10 rounded-lg text-secondary placeholder:text-secondary/40 resize-none text-sm" placeholder="Description" rows={2} value={newAssignment.description} onChange={(e) => setNewAssignment(p => ({ ...p, description: e.target.value }))} />
              <Input type="date" value={newAssignment.deadline} onChange={(e) => setNewAssignment(p => ({ ...p, deadline: e.target.value }))} />
              <div className="flex gap-2">
                <Button className="flex-1" onClick={handleAddAssignment} disabled={isAddingAssignment || !newAssignment.title}>
                  {isAddingAssignment ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding...</> : "+ Add Assignment"}
                </Button>
                <Button variant="secondary" onClick={() => setShowAssignModal(null)}>Done</Button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </DashboardLayout>
  );
}
