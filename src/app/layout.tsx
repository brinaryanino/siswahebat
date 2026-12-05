import type { Metadata } from "next";
import { Nunito, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { SchoolProvider } from "@/features/school-context";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Siswa Hebat – School Management System",
  description:
    "Prototype frontend sistem manajemen sekolah dengan absensi RFID dan sistem poin kedisiplinan 5 hati.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFFDF7] text-[#1E293B]">
        <SchoolProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </SchoolProvider>
      </body>
    </html>
  );
}
