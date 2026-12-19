"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  AiTutorGraphic,
  CalculatorsGraphic,
  DashboardGraphic,
  FormulaLibraryGraphic,
  LessonsGraphic,
  MockExamsGraphic,
  MyMaterialsGraphic,
  MyProgressGraphic,
  PracticeProblemsGraphic,
  ReviewGamesGraphic,
  SettingsGraphic,
  StudyPlannerGraphic,
} from "@/components/FeatureGraphics";

type CategoryId =
  | "ALL"
  | "study"
  | "practice"
  | "tools"
  | "licensing"
  | "personalization";

interface FeatureItem {
  id: string;
  category: Exclude<CategoryId, "ALL">;
  categoryLabel: string;
  title: string;
  description: string;
  href: string;
  cta: string;
  graphic: React.ReactNode;
}

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "ALL", label: "All 12 Features" },
  { id: "study", label: "1. Study & Learning" },
  { id: "practice", label: "2. Practice & Exams" },
  { id: "tools", label: "3. Engineering Tools" },
  { id: "licensing", label: "4. Lifetime Access & Admin" },
  { id: "personalization", label: "5. Personalization & Progress" },
];

const FEATURES: FeatureItem[] = [
  // 1. Study and Learning
  {
    id: "dashboard",
    category: "study",
    categoryLabel: "Study & Learning",
    title: "Dashboard",
    description:
      "Track overall readiness, daily study streaks, XP, weekly study minutes, subject accuracy, and recommended next tasks from one command center.",
    href: "/",
    cta: "Open Dashboard",
    graphic: <DashboardGraphic />,
  },
  {
    id: "lessons",
    category: "study",
    categoryLabel: "Study & Learning",
    title: "Lessons & Notes",
    description:
      "Study structured CELE lessons with KaTeX equations, step-by-step worked examples, Filipino CELE YouTube lectures, highlights, and printable PDF notes.",
    href: "/lessons",
    cta: "Study Lessons",
    graphic: <LessonsGraphic />,
  },
  {
    id: "formulas",
    category: "study",
    categoryLabel: "Study & Learning",
    title: "Formula Library",
    description:
      "Search verified MSTC, HGE, and PSAD formulas with variable definitions, SI units, assumptions, one-click LaTeX copy, favorites, and printable sheets.",
    href: "/formulas",
    cta: "Browse Formulas",
    graphic: <FormulaLibraryGraphic />,
  },

  // 2. Practice and Examinations
  {
    id: "practice",
    category: "practice",
    categoryLabel: "Practice & Exams",
    title: "Practice Problems",
    description:
      "Solve numerical and MCQ engineering problems with configurable tolerances, hints, Answer Elimination, Solution Method Comparisons, and random variations.",
    href: "/practice",
    cta: "Solve Problems",
    graphic: <PracticeProblemsGraphic />,
  },
  {
    id: "exams",
    category: "practice",
    categoryLabel: "Practice & Exams",
    title: "Quizzes & Mock Exams",
    description:
      "Take timed PRC board exam simulations formatted in authentic Courier New exam typography with question navigation, flagging, and instant GWA scoring.",
    href: "/exams",
    cta: "Start Mock Exam",
    graphic: <MockExamsGraphic />,
  },
  {
    id: "games",
    category: "practice",
    categoryLabel: "Practice & Exams",
    title: "Review Games",
    description:
      "Reinforce recall across 10 games including Formula Rush, Engineering Quiz Battle, Spot the Mistake, Formula Matching, SM-2 Flashcards, and Jeopardy.",
    href: "/games",
    cta: "Play Review Games",
    graphic: <ReviewGamesGraphic />,
  },

  // 3. Engineering Tools
  {
    id: "calculators",
    category: "tools",
    categoryLabel: "Engineering Tools",
    title: "Engineering Calculators",
    description:
      "Run 17 unit-tested solvers across Structural, Hydraulics, Geotechnical, Surveying, Transportation, Construction, and Math with live SVG diagrams & unit checks.",
    href: "/calculators",
    cta: "Open Calculators",
    graphic: <CalculatorsGraphic />,
  },
  {
    id: "materials",
    category: "tools",
    categoryLabel: "Engineering Tools",
    title: "My Materials & Notebook",
    description:
      "Upload PDF, text, and image reviewers into your searchable study library with an embedded PDF viewer, duplicate detection, and Personal Notebook.",
    href: "/materials",
    cta: "Open Materials",
    graphic: <MyMaterialsGraphic />,
  },

  // 4. Lifetime Access & Admin
  {
    id: "licensing",
    category: "licensing",
    categoryLabel: "Lifetime Access & Admin",
    title: "One-Time Lifetime Licensing & Admin CMS",
    description:
      "Server-verified lifetime access codes with SHA-256 hashing, device limits, revocation controls, bulk code generation, and content management — zero subscriptions.",
    href: "/activate",
    cta: "Activate Lifetime Code",
    graphic: <AiTutorGraphic />,
  },

  // 5. Personalization and Progress
  {
    id: "planner",
    category: "personalization",
    categoryLabel: "Personalization & Progress",
    title: "Study Planner & Focus Mode",
    description:
      "Generate a 14-day PRC-weighted study schedule (35% PSAD · 35% MSTC · 30% HGE) and log focused study sessions with the built-in Pomodoro timer.",
    href: "/planner",
    cta: "Plan Study Schedule",
    graphic: <StudyPlannerGraphic />,
  },
  {
    id: "progress",
    category: "personalization",
    categoryLabel: "Personalization & Progress",
    title: "My Progress & Mistakes",
    description:
      "Monitor subject mastery, accuracy trends, adaptive recommendations, badges, and clear missed problems in your dedicated Mistake Notebook.",
    href: "/progress",
    cta: "View Progress",
    graphic: <MyProgressGraphic />,
  },
  {
    id: "settings",
    category: "personalization",
    categoryLabel: "Personalization & Progress",
    title: "Settings, Backup & Offline PWA",
    description:
      "Customize light/dark themes, numerical tolerances, export/restore JSON backups, run offline via PWA service worker, and configure cloud/AI keys.",
    href: "/settings",
    cta: "Open Settings",
    graphic: <SettingsGraphic />,
  },
];

export default function FeaturesShowcasePage() {
  const [activeCat, setActiveCat] = useState<CategoryId>("ALL");

  const visibleFeatures =
    activeCat === "ALL"
      ? FEATURES
      : FEATURES.filter((f) => f.category === activeCat);

  const groupedSections = CATEGORIES.filter((c) => c.id !== "ALL")
    .filter((c) => activeCat === "ALL" || activeCat === c.id)
    .map((c) => ({
      ...c,
      items: visibleFeatures.filter((f) => f.category === c.id),
    }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="surface-panel drafting-grid p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
          <Sparkles className="h-3.5 w-3.5" /> Platform Tour
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Explore CELE MASTERY Features
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] max-w-2xl leading-relaxed">
          Every graphic below is a live visual preview of an implemented module inside CELE MASTERY — built specifically for the Philippine Civil Engineering Licensure Examination (MSTC 35%, HGE 30%, PSAD 35%).
        </p>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 pt-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-smooth ${
                activeCat === cat.id
                  ? "bg-[#0F172A] dark:bg-blue-600 text-white border-transparent"
                  : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Organized Category Sections */}
      <div className="space-y-10">
        {groupedSections.map((section) => (
          <section key={section.id} className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-base font-bold">{section.label}</h2>
              <span className="text-xs font-mono-num text-[var(--ink-muted)]">
                {section.items.length} {section.items.length === 1 ? "module" : "modules"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {section.items.map((item) => (
                <article
                  key={item.id}
                  className="surface-panel feature-card p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    {item.graphic}
                    <div className="space-y-1.5 px-1">
                      <div className="text-[10px] font-mono-num uppercase font-semibold text-[var(--accent)]">
                        {item.categoryLabel}
                      </div>
                      <h3 className="text-base font-bold">{item.title}</h3>
                      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-1 pt-2 border-t">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      {item.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
