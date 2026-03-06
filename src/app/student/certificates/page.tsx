"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Award, Calendar, Building2, ExternalLink } from "lucide-react";
import {
  GlassCard,
  GlareCard,
  Badge,
  Avatar,
  CardSkeleton,
} from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/utils";
import type { Certificate, CompanyProfile, MicroInternship } from "@/types/database";
import DashboardLayout from "@/components/layout/dashboard-layout";

interface CertificateWithDetails extends Certificate {
  company_profiles: CompanyProfile;
  assignments: {
    micro_internships: MicroInternship;
  };
}

export default function StudentCertificatesPage() {
  const [certificates, setCertificates] = useState<CertificateWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from("student_profiles")
          .select("id")
          .eq("user_id", user.id)
          .single();

        if (profile) {
          const { data } = await supabase
            .from("certificates")
            .select(`
              *,
              company_profiles (*),
              assignments (
                micro_internships (*)
              )
            `)
            .eq("student_id", profile.id)
            .order("issued_at", { ascending: false });

          if (data) {
            setCertificates(data as CertificateWithDetails[]);
          }
        }
      } catch (error) {
        console.error("Error fetching certificates:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  if (isLoading) {
    return (
      <DashboardLayout role="student">
        <div className="space-y-6">
          <div className="h-8 w-48 bg-primary/30 rounded animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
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
        >
          <h1 className="text-2xl font-bold text-secondary flex items-center gap-3">
            <Award className="w-7 h-7 text-accent" />
            My Certificates
          </h1>
          <p className="text-secondary/60 mt-1">
            View and share your earned certificates
          </p>
        </motion.div>

        {/* Certificates Grid */}
        {certificates.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <Award className="w-16 h-16 text-secondary/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-secondary mb-2">
              No Certificates Yet
            </h3>
            <p className="text-secondary/60 max-w-md mx-auto">
              Complete micro-internships to earn certificates and showcase your
              skills to potential employers.
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((cert, index) => (
              <CertificateCard key={cert.id} certificate={cert} index={index} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function CertificateCard({
  certificate,
  index,
}: {
  certificate: CertificateWithDetails;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: index * 0.1,
      }}
    >
      <Link href={`/certificate/${certificate.id}`}>
        <GlareCard className="h-full cursor-pointer group">
          <div className="p-6 space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-accent/20">
                <Award className="w-6 h-6 text-accent" />
              </div>
              <ExternalLink className="w-4 h-4 text-secondary/30 group-hover:text-accent transition-colors" />
            </div>

            {/* Title */}
            <div>
              <h3 className="font-semibold text-secondary group-hover:text-accent transition-colors line-clamp-2">
                {certificate.assignments?.micro_internships?.title}
              </h3>
            </div>

            {/* Company */}
            <div className="flex items-center gap-2">
              <Avatar
                src={certificate.company_profiles?.logo_url}
                fallback={certificate.company_profiles?.company_name}
                size="sm"
              />
              <span className="text-sm text-secondary/60">
                {certificate.company_profiles?.company_name}
              </span>
            </div>

            {/* Skills */}
            {certificate.skills_certified &&
              certificate.skills_certified.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {certificate.skills_certified.slice(0, 3).map((skill) => (
                    <Badge key={skill} variant="info" size="sm">
                      {skill}
                    </Badge>
                  ))}
                  {certificate.skills_certified.length > 3 && (
                    <Badge variant="default" size="sm">
                      +{certificate.skills_certified.length - 3}
                    </Badge>
                  )}
                </div>
              )}

            {/* Date */}
            <div className="flex items-center gap-2 text-xs text-secondary/40 pt-2 border-t border-glass-border">
              <Calendar className="w-3.5 h-3.5" />
              <span>Issued {formatDate(certificate.issued_at)}</span>
            </div>
          </div>
        </GlareCard>
      </Link>
    </motion.div>
  );
}
