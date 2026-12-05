"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, ChevronDown, Menu, Radio } from "lucide-react";
import { DEMO_USERS } from "@/lib/mock-data";
import type { UserRole } from "@/types/user";

interface HeaderProps {
  role: UserRole;
  userName: string;
  userInitials: string;
  greetingTitle?: string;
  greetingSubtitle?: string;
  onOpenMobileMenu: () => void;
}

export function Header({
  role,
  userName,
  userInitials,
  greetingTitle,
  greetingSubtitle,
  onOpenMobileMenu,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-[#FFFDF7]/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Greeting */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#1E293B] hover:bg-slate-50 lg:hidden"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <p className="text-xs font-medium text-[#64748B]">
              Selamat datang,
            </p>
            <h2 className="truncate text-lg font-bold text-[#1E293B] sm:text-xl">
              {greetingTitle ?? `${userName} 👋`}
            </h2>
            {greetingSubtitle && (
              <p className="hidden truncate text-xs text-[#64748B] sm:block">
                {greetingSubtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right: Kiosk shortcut + Bell + User switcher */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {role !== "student" && (
            <Link
              href="/rfid/kiosk"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100/80 transition-colors"
            >
              <Radio className="h-3.5 w-3.5" />
              RFID Kiosk
            </Link>
          )}

          <Link
            href={
              role === "admin"
                ? "/admin/counseling"
                : role === "teacher"
                ? "/teacher/violations"
                : "/student/announcements"
            }
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-[#64748B] hover:text-[#1E293B] transition-colors"
            aria-label="Notifikasi"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-sm font-medium text-[#1E293B] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#202D4D] text-xs font-semibold text-white">
                {userInitials}
              </div>
              <span className="hidden max-w-[120px] truncate sm:inline">
                {userName}
              </span>
              <ChevronDown className="h-4 w-4 text-[#64748B]" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Ganti Peran Demo
                  </div>
                  {DEMO_USERS.map((u) => {
                    const targetHref =
                      u.role === "admin"
                        ? "/admin/dashboard"
                        : u.role === "teacher"
                        ? "/teacher/dashboard"
                        : "/student/dashboard";
                    return (
                      <Link
                        key={u.id}
                        href={targetHref}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[#1E293B] hover:bg-slate-50"
                      >
                        <div>
                          <div className="font-medium">{u.name}</div>
                          <div className="text-xs text-[#64748B]">
                            {u.title}
                          </div>
                        </div>
                        {u.role === role && (
                          <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                        )}
                      </Link>
                    );
                  })}
                  <div className="my-1 border-t border-slate-100" />
                  <Link
                    href="/rfid/kiosk"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-medium text-[#2563EB] hover:bg-blue-50"
                  >
                    Buka Simulasi RFID Kiosk
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
