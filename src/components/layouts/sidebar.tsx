"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  CalendarCheck,
  FileText,
  GraduationCap,
  Heart,
  HeartHandshake,
  LayoutGrid,
  LogOut,
  Megaphone,
  Radio,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutGrid,
  Users,
  Radio,
  ShieldCheck,
  HeartHandshake,
  FileText,
  Settings,
  LogOut,
  AlertTriangle,
  CalendarCheck,
  Heart,
  Megaphone,
};

interface SidebarProps {
  items: readonly NavItem[];
  bottomItems?: readonly NavItem[];
  subtitle?: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  items,
  bottomItems = [],
  subtitle = "School Management",
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();

  const renderNavLink = (item: NavItem) => {
    const Icon = ICON_MAP[item.icon] ?? LayoutGrid;
    const isActive =
      item.href !== "/login" &&
      (pathname === item.href || pathname.startsWith(`${item.href}/`));

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onCloseMobile}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
          isActive
            ? "bg-[#2563EB] text-white shadow-[0_4px_12px_rgba(37,99,235,0.35)]"
            : "text-slate-300 hover:bg-white/8 hover:text-white"
        )}
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        <span>{item.label}</span>
      </Link>
    );
  };

  const sidebarContent = (
    <div className="relative flex h-full w-64 flex-col overflow-hidden bg-[#1E3A8A] text-white">
      {/* Subtle decorative wave at bottom-left matching mockup */}
      <svg
        className="pointer-events-none absolute bottom-0 left-0 h-44 w-full opacity-20"
        viewBox="0 0 256 176"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 70C45 45 90 110 155 95C205 83 235 45 256 32V176H0V70Z"
          fill="#3B82F6"
        />
        <path
          d="M0 112C65 92 125 148 195 125C225 115 245 102 256 96V176H0V112Z"
          fill="#60A5FA"
        />
      </svg>

      {/* Brand Header */}
      <div className="relative flex items-center justify-between px-5 pt-6 pb-6">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-3"
          onClick={onCloseMobile}
        >
          <img
            src="/logo-mi.jpg"
            alt="Logo MI Al-Firdaus"
            className="h-10 w-10 rounded-xl bg-white object-cover p-0.5 shadow-md"
          />
          <div>
            <div className="text-base font-bold leading-tight tracking-tight text-white">
              Siswa Hebat
            </div>
            <div className="text-[11px] font-medium text-slate-200/90">
              MI Al-Firdaus
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Nav */}
      <nav className="relative flex-1 space-y-1.5 px-3 overflow-y-auto" aria-label="Navigasi utama">
        {items.map(renderNavLink)}
      </nav>

      {/* Bottom Nav */}
      {bottomItems.length > 0 && (
        <div className="relative mt-auto border-t border-white/10 px-3 py-4 space-y-1.5">
          {bottomItems.map(renderNavLink)}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="fixed inset-y-0 left-0 z-30 w-64">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
