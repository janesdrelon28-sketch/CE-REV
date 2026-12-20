import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CeleProvider } from "@/lib/storage";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "CELE MASTERY — Civil Engineering Board Exam Review Platform",
  description:
    "Commercial Philippine Civil Engineering Licensure Examination (PRC CELE) review platform with one-time lifetime access: MSTC (35%), HGE (30%), PSAD (35%), integrated PDF reviewers, 17 engineering calculators, and Courier New mock exams.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0B192C",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <CeleProvider>
          <AppShell>{children}</AppShell>
        </CeleProvider>
      </body>
    </html>
  );
}
