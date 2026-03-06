"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ClipboardCheck,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Star,
  TrendingUp,
  Briefcase,
  DollarSign,
} from "lucide-react";
import {
  GlassCard,
  Button,
  Avatar,
  Badge,
  StatusBadge,
  Modal,
  StarRating,
  Textarea,
  CardSkeleton,
  TableRowSkeleton,
} from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { formatDate, formatCurrency, cn } from "@/lib/utils";
import type {
  ProgressTask,
  AssignmentWithDetails,
  CompanyProfile,
} from "@/types/database";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface TaskWithAssignment extends ProgressTask {
  assignments: AssignmentWithDetails;
}

export default function CompanyDashboard() {
  const [pendingTasks, setPendingTasks] = useState<TaskWithAssignment[]>([]);
  const [stats, setStats] = useState({
    activeProjects: 0,
    pendingApprovals: 0,
    totalSpent: 0,
    completedGigs: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile | null>(null);

  // Review modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskWithAssignment | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get company profile
        const { data: profile } = await supabase
          .from("company_profiles")
          .select("*")
          .eq("user_id", user.id)
          .single() as any;

        if (profile) {
          setCompanyProfile(profile);

          // Fetch pending tasks (under review)
          const { data: tasks } = await supabase
            .from("progress_tracker")
            .select(`
              *,
              assignments (
                *,
                micro_internships (*),
                student_profiles (*)
              )
            `)
            .eq("status", "under_review")
            .eq("is_approved", false) as any;

          // Filter tasks that belong to this company's internships
          if (tasks) {
            const companyTasks = tasks.filter(
              (task: any) =>
                task.assignments?.micro_internships?.company_id === profile.id
            ) as TaskWithAssignment[];
            setPendingTasks(companyTasks);
          }

          // Fetch stats
          const { data: internships } = await supabase
            .from("micro_internships")
            .select("id, stipend")
            .eq("company_id", profile.id) as any;

          if (internships) {
            const activeProjects = internships.length;
            const totalSpent = internships.reduce((acc: number, i: any) => acc + (i.stipend || 0), 0);

            setStats({
              activeProjects,
              pendingApprovals: pendingTasks?.length || 0,
              totalSpent,
              completedGigs: 0,
            });
          }
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Update pending approvals count when pendingTasks changes
  useEffect(() => {
    setStats((prev) => ({ ...prev, pendingApprovals: pendingTasks.length }));
  }, [pendingTasks]);

  const handleApproveTask = async (task: TaskWithAssignment) => {
    try {
      // Update task as approved
      await (supabase
        .from("progress_tracker") as any)
        .update({
          is_approved: true,
          status: "completed",
          completed_at: new Date().toISOString(),
        })
        .eq("id", task.id);

      // Animate removal
      setPendingTasks((prev) => prev.filter((t) => t.id !== task.id));

      // Check if this was the last task - open review modal
      const remainingTasksForAssignment = pendingTasks.filter(
        (t) => t.assignment_id === task.assignment_id && t.id !== task.id
      );

      if (remainingTasksForAssignment.length === 0) {
        // All tasks completed, prompt for review
        setSelectedTask(task);
        setIsReviewModalOpen(true);
      }
    } catch (error) {
      console.error("Error approving task:", error);
    }
  };

  const handleRejectTask = async (task: TaskWithAssignment, feedback: string) => {
    try {
      await (supabase
        .from("progress_tracker") as any)
        .update({
          status: "in_progress",
          feedback,
        })
        .eq("id", task.id);

      setPendingTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (error) {
      console.error("Error rejecting task:", error);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedTask) return;

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Create review
      await (supabase.from("reviews").insert({
        assignment_id: selectedTask.assignment_id,
        reviewer_id: user.id,
        reviewee_id: selectedTask.assignments.student_profiles?.user_id,
        rating: reviewRating,
        comment: reviewComment,
      } as any) as any);

      setIsReviewModalOpen(false);
      setSelectedTask(null);
      setReviewRating(5);
      setReviewComment("");
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout role="company">
        <div className="space-y-6">
          <div className="h-8 w-48 bg-primary/30 rounded animate-pulse" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
          <CardSkeleton className="h-96" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="company">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold text-secondary flex items-center gap-3">
            <LayoutDashboard className="w-7 h-7 text-accent" />
            Company Dashboard
          </h1>
          <p className="text-secondary/60 mt-1">
            Manage your projects and review submissions
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Briefcase className="w-5 h-5" />}
            label="Active Projects"
            value={stats.activeProjects}
            trend="+2 this week"
          />
          <StatCard
            icon={<Clock className="w-5 h-5" />}
            label="Pending Approvals"
            value={stats.pendingApprovals}
            highlight={stats.pendingApprovals > 0}
          />
          <StatCard
            icon={<CheckCircle className="w-5 h-5" />}
            label="Completed Gigs"
            value={stats.completedGigs}
            trend="+5 this month"
          />
          <StatCard
            icon={<DollarSign className="w-5 h-5" />}
            label="Total Spent"
            value={formatCurrency(stats.totalSpent)}
          />
        </div>

        {/* Pending Approvals Table */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-semibold text-secondary">
                Pending Approvals
              </h2>
              {stats.pendingApprovals > 0 && (
                <Badge variant="warning">{stats.pendingApprovals}</Badge>
              )}
            </div>
          </div>

          {pendingTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center"
            >
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <p className="text-secondary/60">
                All caught up! No pending approvals.
              </p>
            </motion.div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-secondary/60">
                      Student
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-secondary/60">
                      Task
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-secondary/60">
                      Project
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-secondary/60">
                      Submitted
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-secondary/60">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {pendingTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        onApprove={() => handleApproveTask(task)}
                        onReject={(feedback) => handleRejectTask(task, feedback)}
                      />
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>

        {/* Review Modal */}
        <Modal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          title="Leave a Review"
          description={`Rate ${selectedTask?.assignments?.student_profiles?.full_name}'s work on this task`}
        >
          <div className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-secondary/80 mb-3">
                Rating
              </label>
              <div className="flex items-center gap-4">
                <StarRating
                  value={reviewRating}
                  onChange={setReviewRating}
                  size="lg"
                />
                <span className="text-lg font-semibold text-accent">
                  {reviewRating}/5
                </span>
              </div>
            </div>

            {/* Comment */}
            <Textarea
              label="Comment (optional)"
              placeholder="Share your feedback about the work quality..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={4}
            />

            {/* Actions */}
            <div className="flex gap-3 justify-end">
              <Button
                variant="ghost"
                onClick={() => setIsReviewModalOpen(false)}
              >
                Skip
              </Button>
              <Button onClick={handleSubmitReview} isLoading={isSubmitting}>
                Submit Review
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}

// Stat Card Component
function StatCard({
  icon,
  label,
  value,
  trend,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: string;
  highlight?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className={cn(
        "p-5 rounded-2xl border backdrop-blur-xl transition-all",
        highlight
          ? "bg-accent/10 border-accent/30 shadow-glow"
          : "bg-primary/15 border-glass-border"
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <span
          className={cn(
            "p-2 rounded-lg",
            highlight ? "bg-accent/20 text-accent" : "bg-primary/20 text-secondary/60"
          )}
        >
          {icon}
        </span>
        {trend && (
          <span className="text-xs text-green-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {trend}
          </span>
        )}
      </div>
      <p
        className={cn(
          "text-2xl font-bold",
          highlight ? "text-accent" : "text-secondary"
        )}
      >
        {value}
      </p>
      <p className="text-sm text-secondary/50 mt-1">{label}</p>
    </motion.div>
  );
}

// Task Row Component with slide-out animation
function TaskRow({
  task,
  onApprove,
  onReject,
}: {
  task: TaskWithAssignment;
  onApprove: () => void;
  onReject: (feedback: string) => void;
}) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const handleReject = () => {
    if (isRejecting && feedback) {
      onReject(feedback);
    } else {
      setIsRejecting(true);
    }
  };

  return (
    <motion.tr
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{
        opacity: 0,
        x: 100,
        transition: { type: "spring", stiffness: 300, damping: 25 },
      }}
      className="border-b border-glass-border/50 hover:bg-primary/5 transition-colors"
    >
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          <Avatar
            src={(task.assignments?.student_profiles as any)?.avatar_url}
            fallback={task.assignments?.student_profiles?.full_name}
            size="md"
          />
          <div>
            <p className="font-medium text-secondary">
              {task.assignments?.student_profiles?.full_name}
            </p>
            <p className="text-xs text-secondary/50">
              {(task.assignments?.student_profiles as any)?.university || "Student"}
            </p>
          </div>
        </div>
      </td>
      <td className="py-4 px-4">
        <p className="font-medium text-secondary">{task.task_name}</p>
        {task.description && (
          <p className="text-xs text-secondary/50 mt-1 line-clamp-1">
            {task.description}
          </p>
        )}
      </td>
      <td className="py-4 px-4">
        <p className="text-sm text-secondary/80">
          {task.assignments?.micro_internships?.title}
        </p>
      </td>
      <td className="py-4 px-4">
        <p className="text-sm text-secondary/60">
          {formatDate(task.updated_at)}
        </p>
      </td>
      <td className="py-4 px-4">
        <AnimatePresence mode="wait">
          {isRejecting ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Feedback..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="flex-1 px-3 py-1.5 text-sm bg-background-dark/50 border border-glass-border rounded-lg text-secondary focus:outline-none focus:border-accent"
              />
              <Button size="sm" variant="danger" onClick={handleReject}>
                Send
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsRejecting(false)}
              >
                <XCircle className="w-4 h-4" />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-end gap-2"
            >
              <Button size="sm" variant="ghost">
                <Eye className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setIsRejecting(true)}
              >
                <XCircle className="w-4 h-4" />
              </Button>
              <Button size="sm" onClick={onApprove}>
                <CheckCircle className="w-4 h-4 mr-1" />
                Approve
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </td>
    </motion.tr>
  );
}
