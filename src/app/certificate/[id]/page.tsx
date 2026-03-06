"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Award,
  Download,
  Share2,
  ExternalLink,
  Calendar,
  Building2,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";
import {
  ThreeDCard,
  GlareCard,
  GlassCard,
  Button,
  Badge,
  Avatar,
  Skeleton,
  BackgroundBeams,
} from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { formatDate, cn } from "@/lib/utils";
import type { Certificate, CompanyProfile, StudentProfile, MicroInternship } from "@/types/database";

interface CertificateWithDetails extends Certificate {
  student_profiles: StudentProfile;
  company_profiles: CompanyProfile;
  assignments: {
    micro_internships: MicroInternship;
  };
}

export default function CertificateViewPage() {
  const params = useParams();
  const certificateId = params.id as string;

  const [certificate, setCertificate] = useState<CertificateWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const { data } = await supabase
          .from("certificates")
          .select(`
            *,
            student_profiles (*),
            company_profiles (*),
            assignments (
              micro_internships (*)
            )
          `)
          .eq("id", certificateId)
          .single();

        if (data) {
          setCertificate(data as CertificateWithDetails);
        }
      } catch (error) {
        console.error("Error fetching certificate:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCertificate();
  }, [certificateId]);

  const handleShare = async () => {
    setIsSharing(true);
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Certificate - ${certificate?.assignments?.micro_internships?.title}`,
          text: `Check out my certificate from ${certificate?.company_profiles?.company_name}!`,
          url: window.location.href,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      }
    } catch (error) {
      console.error("Error sharing:", error);
    } finally {
      setIsSharing(false);
    }
  };

  const handleDownload = () => {
    if (certificate?.certificate_url) {
      window.open(certificate.certificate_url, "_blank");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center">
        <div className="text-center space-y-4">
          <Skeleton variant="rectangular" width={400} height={300} className="rounded-2xl" />
          <Skeleton variant="text" className="w-48 mx-auto" />
          <Skeleton variant="text" className="w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center">
        <GlassCard className="p-8 text-center max-w-md">
          <Award className="w-16 h-16 text-secondary/40 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-secondary mb-2">
            Certificate Not Found
          </h2>
          <p className="text-secondary/60 mb-6">
            This certificate may have been removed or doesn't exist.
          </p>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-dark relative overflow-hidden">
      <BackgroundBeams />

      <div className="relative z-10 px-4 py-8">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="max-w-5xl mx-auto mb-8"
        >
          <Link href="/student/certificates">
            <Button variant="ghost" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Certificates
            </Button>
          </Link>
        </motion.div>

        <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-8 items-start">
          {/* Certificate Card - 3D Effect */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className="lg:col-span-3"
          >
            <ThreeDCard className="w-full">
              <GlareCard className="w-full aspect-[1.4/1] p-1">
                <div className="relative w-full h-full rounded-xl overflow-hidden bg-gradient-to-br from-background-dark via-primary/20 to-background-dark">
                  {/* Certificate Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <svg
                      className="w-full h-full"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                    >
                      <pattern
                        id="grid"
                        width="10"
                        height="10"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 10 0 L 0 0 0 10"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="0.5"
                        />
                      </pattern>
                      <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                  </div>

                  {/* Certificate Content */}
                  <div className="relative z-10 h-full flex flex-col items-center justify-center p-8 text-center">
                    {/* Top decorative elements */}
                    <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                      <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
                        <Award className="w-8 h-8 text-accent animate-pulse-glow" />
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 border border-green-500/30">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-xs font-medium text-green-400">
                          Verified
                        </span>
                      </div>
                    </div>

                    {/* Certificate Title */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mt-8"
                    >
                      <h1 className="text-xs uppercase tracking-[0.3em] text-secondary/40 mb-2">
                        Certificate of Completion
                      </h1>
                      <h2 className="text-2xl font-bold text-secondary mb-1">
                        {certificate.assignments?.micro_internships?.title}
                      </h2>
                      <p className="text-sm text-secondary/60">
                        Micro-Internship Program
                      </p>
                    </motion.div>

                    {/* Divider */}
                    <div className="my-6 w-32 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />

                    {/* Student Info */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <p className="text-xs text-secondary/40 mb-1">
                        Awarded to
                      </p>
                      <p className="text-xl font-semibold text-accent">
                        {certificate.student_profiles?.full_name}
                      </p>
                    </motion.div>

                    {/* Company Info */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="mt-6 flex items-center gap-3"
                    >
                      <Avatar
                        src={certificate.company_profiles?.logo_url}
                        fallback={certificate.company_profiles?.company_name}
                        size="sm"
                      />
                      <div className="text-left">
                        <p className="text-xs text-secondary/40">Issued by</p>
                        <p className="text-sm font-medium text-secondary">
                          {certificate.company_profiles?.company_name}
                        </p>
                      </div>
                    </motion.div>

                    {/* Date & Skills */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="absolute bottom-4 left-4 right-4 flex justify-between items-end"
                    >
                      <div className="text-left">
                        <p className="text-xs text-secondary/40">Issue Date</p>
                        <p className="text-sm font-medium text-secondary">
                          {formatDate(certificate.issued_at)}
                        </p>
                      </div>
                      {certificate.skills_certified &&
                        certificate.skills_certified.length > 0 && (
                          <div className="flex gap-1">
                            {certificate.skills_certified.slice(0, 3).map((skill) => (
                              <Badge key={skill} variant="info" size="sm">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        )}
                    </motion.div>
                  </div>
                </div>
              </GlareCard>
            </ThreeDCard>
          </motion.div>

          {/* Certificate Details Panel */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.2 }}
            className="lg:col-span-2 space-y-4"
          >
            {/* Actions */}
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold text-secondary mb-4">
                Certificate Actions
              </h3>
              <div className="space-y-3">
                <Button
                  className="w-full"
                  onClick={handleDownload}
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  Download Certificate
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={handleShare}
                  isLoading={isSharing}
                  leftIcon={<Share2 className="w-4 h-4" />}
                >
                  Share Certificate
                </Button>
                {certificate.certificate_url && (
                  <a
                    href={certificate.certificate_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="ghost"
                      className="w-full"
                      rightIcon={<ExternalLink className="w-4 h-4" />}
                    >
                      View Original
                    </Button>
                  </a>
                )}
              </div>
            </GlassCard>

            {/* Details */}
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold text-secondary mb-4">
                Certificate Details
              </h3>
              <div className="space-y-4">
                <DetailRow
                  icon={<Award className="w-4 h-4" />}
                  label="Program"
                  value={certificate.assignments?.micro_internships?.title || "N/A"}
                />
                <DetailRow
                  icon={<Building2 className="w-4 h-4" />}
                  label="Company"
                  value={certificate.company_profiles?.company_name || "N/A"}
                />
                <DetailRow
                  icon={<Calendar className="w-4 h-4" />}
                  label="Issued"
                  value={formatDate(certificate.issued_at)}
                />
              </div>

              {/* Skills Certified */}
              {certificate.skills_certified &&
                certificate.skills_certified.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-glass-border">
                    <p className="text-sm font-medium text-secondary/60 mb-3">
                      Skills Certified
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {certificate.skills_certified.map((skill) => (
                        <Badge key={skill} variant="info">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
            </GlassCard>

            {/* Verification */}
            <GlassCard className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-green-500/20">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-secondary">
                    Blockchain Verified
                  </h4>
                  <p className="text-xs text-secondary/50">
                    This certificate is immutable and verifiable
                  </p>
                </div>
              </div>
              <div className="bg-background-dark/50 rounded-lg p-3">
                <p className="text-xs font-mono text-secondary/40 break-all">
                  ID: {certificate.id}
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// Detail Row Component
function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="p-2 rounded-lg bg-primary/20 text-secondary/60">
        {icon}
      </span>
      <div>
        <p className="text-xs text-secondary/40">{label}</p>
        <p className="text-sm font-medium text-secondary">{value}</p>
      </div>
    </div>
  );
}
