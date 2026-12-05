"use client";

import React from "react";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { HeartIndicator } from "@/components/shared/heart-indicator";
import { PageHeader } from "@/components/shared/page-header";
import { DisciplineStatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchool } from "@/features/school-context";
import { DISCIPLINE_CONFIG } from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";
import { getDisciplineStatus } from "@/services/discipline.service";

const DEMO_STUDENT_ID = "stu-03";

export default function StudentDisciplinePage() {
  const { students, violations, heartHistory } = useSchool();
  const student = students.find((s) => s.id === DEMO_STUDENT_ID) ?? students[0];
  const myViolations = violations.filter((v) => v.studentId === student?.id);
  const myHistory = heartHistory.filter((h) => h.studentId === student?.id);

  if (!student) return null;

  return (
    <DashboardLayout
      role="student"
      greetingTitle="Poin & Kedisiplinan Saya"
      greetingSubtitle="Pantau sisa poin hati dan catatan pembinaan dari guru"
    >
      <PageHeader
        title="Kedisiplinan Pribadi"
        description={`Periode ${DISCIPLINE_CONFIG.WEEKLY_LABEL}`}
      />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Sisa Poin Hati Saat Ini</CardTitle>
            <DisciplineStatusBadge status={getDisciplineStatus(student.hearts)} />
          </CardHeader>
          <CardContent>
            <HeartIndicator hearts={student.hearts} size="lg" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Pelanggaran</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {myViolations.map((v) => (
                <div
                  key={v.id}
                  className="rounded-xl border border-slate-100 p-3.5 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1E293B]">
                      {v.categoryName}
                    </span>
                    <Badge variant="heart">-{v.heartDeduction} hati</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {formatShortDate(v.date)} · {v.reportedBy}
                  </p>
                  {v.notes && (
                    <p className="mt-1.5 text-xs text-[#64748B]">
                      Catatan: {v.notes}
                    </p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat Perubahan Poin Hati</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {myHistory.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5 text-sm"
                >
                  <div>
                    <div className="font-medium text-[#1E293B]">{h.reason}</div>
                    <div className="text-xs text-[#64748B]">
                      {formatShortDate(h.date)} · {h.previousHearts} →{" "}
                      {h.newHearts} hati
                    </div>
                  </div>
                  <Badge variant="heart">{h.change} hati</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
