"use client";

import React from "react";
import { Megaphone } from "lucide-react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchool } from "@/features/school-context";
import { formatShortDate } from "@/lib/utils";

export default function StudentAnnouncementsPage() {
  const { announcements } = useSchool();

  return (
    <DashboardLayout
      role="student"
      greetingTitle="Pengumuman Sekolah"
      greetingSubtitle="Informasi kegiatan dan tata tertib terbaru"
    >
      <PageHeader
        title="Pengumuman & Informasi"
        description="Informasi resmi dari sekolah untuk seluruh siswa."
      />

      <div className="space-y-4">
        {announcements.map((ann) => (
          <Card key={ann.id}>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Megaphone className="h-4 w-4" />
                </div>
                <CardTitle>{ann.title}</CardTitle>
              </div>
              <Badge variant="default">{ann.category}</Badge>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-[#64748B]">
              <p>{ann.content}</p>
              <div className="text-xs">
                Dipublikasikan oleh <strong>{ann.author}</strong> ·{" "}
                {formatShortDate(ann.date)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
