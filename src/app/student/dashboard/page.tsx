"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Briefcase,
  Trophy,
  Target,
  TrendingUp,
  Clock,
  ChevronRight,
  Bell,
} from "lucide-react";
import {
  BentoGrid,
  BentoGridItem,
  GlassCard,
  RadialProgress,
  ProgressBar,
  Badge,
  StatusBadge,
  MatchBadge,
  Avatar,
  Button,
  CardSkeleton,
  LeaderboardSkeleton,
  TrustScoreBadge,
} from "@/components/ui";
import {
  supabase,
  getMatchScore,
  getUserTrustScore,
  getGlobalLeaderboard,
} from "@/lib/supabase";
import { calculateProgress, formatCurrency, truncateText } from "@/lib/utils";
import type {
  MicroInternshipWithCompany,
  ApplicationWithDetails,
  LeaderboardEntry,
  ProgressTask,
} from "@/types/database";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface InternshipWithMatch extends MicroInternshipWithCompany {
  matchScore: number;
}

export default function StudentDashboard() {
  const [applications, setApplications] = useState<ApplicationWithDetails[]>([]);
  const [recommendedGigs, setRecommendedGigs] = useState<InternshipWithMatch[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [progressTasks, setProgressTasks] = useState<ProgressTask[]>([]);
  const [trustScore, setTrustScore] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get student profile
        const { data: profile } = await supabase
          .from("student_profiles")
          .select("id")
          .eq("user_id", user.id)
          .single() as any;

        if (profile) {
          setStudentId(profile.id);
          
          // Fetch trust score
          const score = await getUserTrustScore(user.id);
          setTrustScore(score);

          // Fetch applications with related data
          const { data: apps } = await supabase
            .from("applications")
            .select(`
              *,
              micro_internships (
                *,
                company_profiles (*)
              ),
              student_profiles (*)
            `)
            .eq("student_id", profile.id)
            .order("created_at", { ascending: false })
            .limit(5);

          if (apps) {
            setApplications(apps as ApplicationWithDetails[]);
          }

          // Fetch progress tasks via accepted/completed applications → progress_tracker
          const { data: acceptedApps } = await supabase
            .from("applications")
            .select("id")
            .eq("student_id", profile.id)
            .in("status", ["accepted", "completed"]) as any;

          if (acceptedApps && acceptedApps.length > 0) {
            const appIds = acceptedApps.map((a: any) => a.id);
            const { data: tasks } = await supabase
              .from("progress_tracker")
              .select("id, is_approved, status")
              .in("application_id", appIds) as any;

            if (tasks) {
              setProgressTasks(tasks);
            }
          }

          // Fetch recommended internships with match scores
          const { data: internships } = await supabase
            .from("micro_internships")
            .select(`
              *,
              company_profiles (*)
            `)
            .limit(6) as any;

          if (internships) {
            // Calculate match scores for each internship
            const internshipsWithScores = await Promise.all(
              internships.map(async (internship: any) => {
                const matchScore = await getMatchScore(profile.id, internship.id);
                return { ...internship, matchScore } as InternshipWithMatch;
              })
            );

            // Sort by match score descending
            internshipsWithScores.sort((a, b) => b.matchScore - a.matchScore);
            setRecommendedGigs(internshipsWithScores);
          }
        }

        // Fetch global leaderboard
        const leaders = await getGlobalLeaderboard(5);
        setLeaderboard(leaders || []);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();

    // Re-fetch when window regains focus (e.g. student switches back from company tab)
    const onFocus = () => fetchDashboardData();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const overallProgress = calculateProgress(progressTasks);

  if (isLoading) {
    return (
      <DashboardLayout role="student">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-8 w-48 bg-primary/30 rounded animate-pulse" />
              <div className="h-4 w-64 bg-primary/20 rounded animate-pulse" />
            </div>
          </div>
          <BentoGrid>
            <BentoGridItem colSpan={1}>
              <CardSkeleton />
            </BentoGridItem>
            <BentoGridItem colSpan={2}>
              <CardSkeleton />
            </BentoGridItem>
            <BentoGridItem colSpan={1}>
              <LeaderboardSkeleton />
            </BentoGridItem>
          </BentoGrid>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold text-secondary flex items-center gap-3">
              <LayoutDashboard className="w-7 h-7 text-accent" />
              Dashboard
            </h1>
            <p className="text-secondary/60 mt-1">
              Track your progress and discover new opportunities
            </p>
          </div>
          <div className="flex items-center gap-3">
            <TrustScoreBadge score={trustScore} />
            <Button variant="ghost" size="sm">
              <Bell className="w-5 h-5" />
            </Button>
          </div>
        </motion.div>

        {/* Bento Grid Layout */}
        <BentoGrid>
          {/* Progress Card */}
          <BentoGridItem
            icon={<Target className="w-5 h-5" />}
            title="Current Progress"
            description="Tasks approved in active gigs"
            glowOnHover
          >
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <RadialProgress
                value={overallProgress}
                size={140}
                strokeWidth={10}
                label="Completed"
              />
              <div className="text-center">
                <p className="text-sm text-secondary/60">
                  {progressTasks.filter((t) => t.is_approved).length} of{" "}
                  {progressTasks.length} tasks approved
                </p>
              </div>
            </div>
          </BentoGridItem>

          {/* Recommended Gigs - Matchmaking Feed */}
          <BentoGridItem
            colSpan={2}
            icon={<Briefcase className="w-5 h-5" />}
            title="Recommended for You"
            description="AI-matched opportunities based on your skills"
          >
            <div className="space-y-3 mt-2">
              {recommendedGigs.length === 0 ? (
                <p className="text-secondary/40 text-center py-8">
                  No opportunities available at the moment
                </p>
              ) : (
                recommendedGigs.slice(0, 3).map((gig, index) => (
                  <GigCard key={gig.id} gig={gig} index={index} />
                ))
              )}
              {recommendedGigs.length > 3 && (
                <Button variant="ghost" className="w-full mt-2" rightIcon={<ChevronRight className="w-4 h-4" />}>
                  View All Opportunities
                </Button>
              )}
            </div>
          </BentoGridItem>

          {/* Leaderboard */}
          <BentoGridItem
            icon={<Trophy className="w-5 h-5" />}
            title="Top Performers"
            description="Global student leaderboard"
            rowSpan={2}
          >
            <div className="space-y-2 mt-2">
              {leaderboard.map((entry, index) => (
                <LeaderboardRow
                  key={entry.student_id}
                  entry={entry}
                  rank={index + 1}
                />
              ))}
            </div>
          </BentoGridItem>

          {/* Active Applications */}
          <BentoGridItem
            colSpan={2}
            icon={<Clock className="w-5 h-5" />}
            title="Your Applications"
            description="Track your application status"
          >
            <div className="space-y-3 mt-2">
              {applications.length === 0 ? (
                <p className="text-secondary/40 text-center py-8">
                  No active applications yet
                </p>
              ) : (
                applications.slice(0, 3).map((app) => (
                  <ApplicationCard key={app.id} application={app} />
                ))
              )}
            </div>
          </BentoGridItem>

          {/* Quick Stats */}
          <BentoGridItem
            icon={<TrendingUp className="w-5 h-5" />}
            title="Quick Stats"
            glowOnHover
          >
            <div className="grid grid-cols-2 gap-4 mt-4">
              <StatCard
                label="Active Gigs"
                value={applications.filter((a) => a.status === "accepted").length.toString()}
              />
              <StatCard
                label="Pending"
                value={applications.filter((a) => a.status === "pending").length.toString()}
              />
              <StatCard
                label="Completed"
                value={progressTasks.filter((t) => t.is_approved).length.toString()}
              />
              <StatCard label="Trust Score" value={trustScore.toFixed(1)} />
            </div>
          </BentoGridItem>
        </BentoGrid>
      </div>
    </DashboardLayout>
  );
}

// Gig Card Component
function GigCard({ gig, index }: { gig: InternshipWithMatch; index: number }) {
  const isHighMatch = gig.matchScore >= 80;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: index * 0.1,
      }}
      whileHover={{ scale: 1.01 }}
      className={`p-4 rounded-xl border transition-all cursor-pointer ${
        isHighMatch
          ? "bg-accent/10 border-accent/30 shadow-glow"
          : "bg-primary/10 border-glass-border hover:border-accent/30"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-secondary truncate">{gig.title}</h4>
            <MatchBadge score={gig.matchScore} />
          </div>
          <p className="text-sm text-secondary/60 mb-2">
            {gig.company_profiles?.company_name}
          </p>
          <p className="text-xs text-secondary/50 line-clamp-2">
            {truncateText(gig.description, 100)}
          </p>
          <div className="flex items-center gap-3 mt-3">
            <span className="text-sm font-medium text-accent">
              {formatCurrency(gig.budget)}
            </span>
            <span className="text-xs text-secondary/40">
              {gig.duration_days} days
            </span>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-secondary/40 flex-shrink-0" />
      </div>
    </motion.div>
  );
}

// Leaderboard Row Component
function LeaderboardRow({
  entry,
  rank,
}: {
  entry: LeaderboardEntry;
  rank: number;
}) {
  const getRankStyle = (r: number) => {
    if (r === 1) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    if (r === 2) return "bg-gray-400/20 text-gray-300 border-gray-400/30";
    if (r === 3) return "bg-orange-500/20 text-orange-400 border-orange-500/30";
    return "bg-primary/20 text-secondary/60 border-glass-border";
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.1 }}
      className="flex items-center gap-3 p-2 rounded-lg hover:bg-primary/10 transition-colors"
    >
      <div
        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border ${getRankStyle(
          rank
        )}`}
      >
        {rank}
      </div>
      <Avatar
        src={entry.avatar_url}
        fallback={entry.full_name}
        size="sm"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-secondary truncate">
          {entry.full_name}
        </p>
        <p className="text-xs text-secondary/50">
          {entry.completed_gigs} gigs completed
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-accent">
          {formatCurrency(entry.total_earnings)}
        </p>
        <p className="text-xs text-secondary/40">
          ★ {entry.trust_score.toFixed(1)}
        </p>
      </div>
    </motion.div>
  );
}

// Application Card Component
function ApplicationCard({ application }: { application: ApplicationWithDetails }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between p-3 rounded-xl bg-primary/10 border border-glass-border"
    >
      <div className="flex items-center gap-3">
        <Avatar
          src={application.micro_internships?.company_profiles?.logo_url}
          fallback={application.micro_internships?.company_profiles?.company_name}
          size="md"
        />
        <div>
          <p className="font-medium text-secondary">
            {application.micro_internships?.title}
          </p>
          <p className="text-xs text-secondary/50">
            {application.micro_internships?.company_profiles?.company_name}
          </p>
        </div>
      </div>
      <StatusBadge status={application.status as any} />
    </motion.div>
  );
}

// Stat Card Component
function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center p-3 rounded-lg bg-primary/10">
      <p className="text-xl font-bold text-accent">{value}</p>
      <p className="text-xs text-secondary/50">{label}</p>
    </div>
  );
}
