import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CeleProvider } from "@/lib/storage";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "CELE MASTERY — Civil Engineering Board Exam Review Platform",
  description:
    "Complete Philippine Civil Engineering Licensure Examination (PRC CELE) learning platform: MSTC (35%), HGE (30%), PSAD (35%), Google Drive integration, calculators, mock board exams, 10 games, and AI Tutor.",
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
      <body>
        <CeleProvider>
          <AppShell>{children}</AppShell>
        </CeleProvider>
      </body>
    </html>
  );
}
