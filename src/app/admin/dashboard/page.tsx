"use client";

import React, { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Heart, Users } from "lucide-react";
import { AttendanceChart } from "@/components/dashboard/attendance-chart";
import { DisciplineOverviewCard } from "@/components/dashboard/discipline-overview-card";
import { RecentAttendanceCard } from "@/components/dashboard/recent-attendance-card";
import {
  TopViolationsCard,
  type TopViolationItem,
} from "@/components/dashboard/top-violations-card";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { StatCard } from "@/components/shared/stat-card";
import { useSchool } from "@/features/school-context";
import { TODAY_DATE } from "@/lib/mock-data";
import { getDisciplineStatus } from "@/services/discipline.service";

export default function AdminDashboardPage() {
  const { students, attendance, violations } = useSchool();

  const stats = useMemo(() => {
    const totalStudents = students.length;
    const todayAttendance = attendance.filter((a) => a.date === TODAY_DATE);
    const presentToday = todayAttendance.filter(
      (a) => a.status === "Hadir" || a.status === "Terlambat"
    ).length;
    const attendancePct =
      totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0;

    const totalHearts = students.reduce((sum, s) => sum + s.hearts, 0);
    const todayViolations = violations.filter((v) => v.date === TODAY_DATE).length;

    let normalCount = 0;
    let attentionCount = 0;
    let counselingCount = 0;

    for (const student of students) {
      const status = getDisciplineStatus(student.hearts);
      if (status === "Normal") normalCount += 1;
      else if (status === "Perlu Perhatian") attentionCount += 1;
      else counselingCount += 1;
    }

    const recentRecords = todayAttendance
      .filter((a) => a.checkInTime !== null)
      .sort((a, b) => (b.checkInTime ?? "").localeCompare(a.checkInTime ?? ""));

    const violationCounts = new Map<string, TopViolationItem>();
    for (const v of violations) {
      const current = violationCounts.get(v.studentId);
      if (current) {
        current.count += 1;
      } else {
        violationCounts.set(v.studentId, {
          studentId: v.studentId,
          studentName: v.studentName,
          className: v.className,
          count: 1,
        });
      }
    }

    const topViolations = Array.from(violationCounts.values()).sort(
      (a, b) => b.count - a.count
    );

    return {
      totalStudents,
      presentToday,
      attendancePct,
      totalHearts,
      todayViolations,
      normalCount,
      attentionCount,
      counselingCount,
      recentRecords,
      topViolations,
    };
  }, [students, attendance, violations]);

  return (
    <DashboardLayout
      role="admin"
      greetingTitle="Admin Sekolah 👋"
      greetingSubtitle="Berikut ringkasan aktivitas sekolah hari ini"
    >
      <div className="space-y-6">
        {/* Row 1: 4 Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Siswa"
            value={stats.totalStudents}
            icon={<Users className="h-6 w-6" />}
            tone="blue"
          />
          <StatCard
            title="Hadir Hari Ini"
            value={stats.presentToday}
            icon={<CheckCircle2 className="h-6 w-6" />}
            tone="green"
            badgeText={`${stats.attendancePct}%`}
          />
          <StatCard
            title="Total Poin Hati"
            value={stats.totalHearts}
            icon={<Heart className="h-6 w-6 fill-[#EC5B83]" />}
            tone="pink"
          />
          <StatCard
            title="Pelanggaran Hari Ini"
            value={stats.todayViolations}
            icon={<AlertTriangle className="h-6 w-6" />}
            tone="amber"
          />
        </section>

        {/* Row 2: Attendance Chart + Discipline Overview */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AttendanceChart
              todayPercentage={stats.attendancePct}
              todayPresentCount={stats.presentToday}
              totalStudents={stats.totalStudents}
            />
          </div>
          <div className="lg:col-span-4">
            <DisciplineOverviewCard
              normalCount={stats.normalCount}
              attentionCount={stats.attentionCount}
              counselingCount={stats.counselingCount}
            />
          </div>
        </section>

        {/* Row 3: Recent Attendance + Top Violations */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RecentAttendanceCard records={stats.recentRecords} />
          <TopViolationsCard items={stats.topViolations} />
        </section>
      </div>
    </DashboardLayout>
  );
}
