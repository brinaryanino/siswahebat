"use client";

import React, { useState } from "react";
import { Header } from "@/components/layouts/header";
import { Sidebar, type NavItem } from "@/components/layouts/sidebar";
import {
  ADMIN_BOTTOM_NAV_ITEMS,
  ADMIN_NAV_ITEMS,
  STUDENT_NAV_ITEMS,
  TEACHER_NAV_ITEMS,
} from "@/lib/constants";
import { DEMO_USERS } from "@/lib/mock-data";
import type { UserRole } from "@/types/user";

interface DashboardLayoutProps {
  role: UserRole;
  greetingTitle?: string;
  greetingSubtitle?: string;
  children: React.ReactNode;
}

export function DashboardLayout({
  role,
  greetingTitle,
  greetingSubtitle,
  children,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const user =
    DEMO_USERS.find((u) => u.role === role) ?? DEMO_USERS[0];

  const navConfig: {
    items: readonly NavItem[];
    bottomItems?: readonly NavItem[];
    subtitle: string;
  } =
    role === "admin"
      ? {
          items: ADMIN_NAV_ITEMS,
          bottomItems: ADMIN_BOTTOM_NAV_ITEMS,
          subtitle: "School Management",
        }
      : role === "teacher"
      ? {
          items: TEACHER_NAV_ITEMS,
          subtitle: "Portal Guru",
        }
      : {
          items: STUDENT_NAV_ITEMS,
          subtitle: "Portal Siswa",
        };

  return (
    <div className="flex min-h-screen bg-[#F5F6FC]">
      <Sidebar
        items={navConfig.items}
        bottomItems={navConfig.bottomItems}
        subtitle={navConfig.subtitle}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          role={role}
          userName={user.name}
          userInitials={user.initials}
          greetingTitle={greetingTitle}
          greetingSubtitle={greetingSubtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
