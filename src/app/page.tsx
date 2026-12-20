"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Flame,
  KeyRound,
  Megaphone,
  PenTool,
  PlayCircle,
  ShieldCheck,
  Target,
  Youtube,
  FileText,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { computeReadinessMetrics, useCele } from "@/lib/storage";
import { getFormulaOfTheDay } from "@/data/formulas";
import { CELE_LESSONS } from "@/data/lessons";
import { FILIPINO_CE_CHANNELS } from "@/data/youtube";
import { MathBlock } from "@/components/MathBlock";
import {
  CalculatorsGraphic,
  MockExamsGraphic,
  ReviewGamesGraphic,
} from "@/components/FeatureGraphics";

interface PublicAnnouncement {
  id: string;
  title: string;
  body: string;
  category: string;
  createdAt: string;
}

interface PublicReviewer {
  id: string;
  title: string;
  examGroup: string;
  filename: string;
}

export default function DashboardPage() {
  const { state, hydrated, toggleFavoriteFormula } = useCele();
  const metrics = useMemo(() => computeReadinessMetrics(state), [state]);
  const formulaOfDay = useMemo(() => getFormulaOfTheDay(), []);

  const [licenseChecked, setLicenseChecked] = useState(false);
  const [licenseActive, setLicenseActive] = useState(false);
  const [licenseMask, setLicenseMask] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<PublicAnnouncement[]>([]);
  const [recentReviewers, setRecentReviewers] = useState<PublicReviewer[]>([]);

  useEffect(() => {
    fetch("/api/license/status")
      .then((r) => r.json())
      .then((d) => {
        setLicenseActive(Boolean(d.active));
        setLicenseMask(d.license?.codeMask || null);
      })
      .catch(() => {})
      .finally(() => setLicenseChecked(true));

    fetch("/api/platform/public")
      .then((r) => r.json())
      .then((d) => {
        setAnnouncements((d.announcements || []).slice(0, 2));
        setRecentReviewers((d.reviewers || []).slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const daysUntilExam = useMemo(() => {
    if (!hydrated) return 0;
    const diff = new Date(state.profile.targetExamDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  }, [state.profile.targetExamDate, hydrated]);

  const weeklyData = useMemo(() => {
    if (!hydrated) return [];
    const days: { day: string; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      const mins = state.studySessions
        .filter((s) => s.date === iso)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      days.push({ day: label, minutes: mins });
    }
    return days;
  }, [state.studySessions, hydrated]);

  const subjectPerfData = [
    { subject: "MSTC (35%)", accuracy: Math.round(metrics.mstcAcc) },
    { subject: "HGE (30%)", accuracy: Math.round(metrics.hgeAcc) },
    { subject: "PSAD (35%)", accuracy: Math.round(metrics.psadAcc) },
  ];

  const recommendedLesson =
    CELE_LESSONS.find((l) => !state.lessonMeta[l.id]?.completed) || CELE_LESSONS[0];
  const isFodSaved = state.favoriteFormulaIds.includes(formulaOfDay.id);

  if (!hydrated) {
    return <div className="p-8 text-sm text-[var(--ink-muted)]">Loading CELE MASTERY…</div>;
  }

  return (
    <div className="space-y-7">
      {/* Top Hero + Lifetime Access Status */}
      <section className="surface-panel drafting-grid p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Target className="h-3.5 w-3.5" />
              PRC CELE · {daysUntilExam} Days Left
            </span>
            {licenseChecked && licenseActive ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-semibold">
                <ShieldCheck className="h-3 w-3" /> Lifetime Access ({licenseMask})
              </span>
            ) : licenseChecked ? (
              <Link
                href="/activate"
                className="inline-flex items-center gap-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 px-2.5 py-0.5 text-[11px] font-semibold hover:underline"
              >
                <KeyRound className="h-3 w-3" /> Activate Lifetime Code
              </Link>
            ) : null}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to review, {state.profile.name}?
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            Every metric below reflects your real stored study activity. Follow the 3-step review loop: study lessons &amp; videos, drill verified problems, then test yourself in the Courier New PRC Mock Exam.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 lg:border-l pt-4 lg:pt-0 lg:pl-6">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
              Readiness
            </div>
            <div className="text-3xl font-bold font-mono-num text-[var(--accent)]">
              {metrics.readinessScore}
              <span className="text-sm font-normal text-[var(--ink-muted)]">/100</span>
            </div>
            <div className="text-[11px] text-[var(--ink-muted)]">Internal study metric</div>
          </div>
          <div className="h-12 w-px bg-[var(--border)]" />
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
              Streak
            </div>
            <div className="text-2xl font-bold font-mono-num inline-flex items-center gap-1">
              <Flame className="h-5 w-5 text-amber-500" />
              {state.streakDays}d
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] font-mono-num">{state.xp} XP</div>
          </div>
        </div>
      </section>

      {/* Platform Announcements Strip (From Admin CMS) */}
      {announcements.length > 0 && (
        <section className="surface-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border-l-4 border-l-[var(--accent)]">
          <div className="flex items-start gap-3">
            <Megaphone className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <div className="font-bold text-[var(--ink-primary)]">
                <span className="uppercase font-mono-num text-[10px] text-[var(--accent)] mr-2">
                  [{announcements[0].category}]
                </span>
                {announcements[0].title}
              </div>
              <p className="text-[var(--ink-secondary)]">{announcements[0].body}</p>
            </div>
          </div>
          <Link
            href="/materials"
            className="shrink-0 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            View Reviewers →
          </Link>
        </section>
      )}

      {/* Guided 3-Step Start Studying Flow */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href={`/lessons?id=${recommendedLesson.id}`}
          className="surface-panel feature-card p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent)]">
              <span className="h-6 w-6 rounded-full bg-[var(--accent-soft)] flex items-center justify-center font-mono-num">
                1
              </span>
              CONTINUE STUDYING
            </div>
            <h2 className="text-base font-bold">{recommendedLesson.title}</h2>
            <p className="text-xs text-[var(--ink-secondary)] line-clamp-2">
              {recommendedLesson.overview}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <BookOpen className="h-3.5 w-3.5" /> Open Lesson <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          href="/practice"
          className="surface-panel feature-card p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span className="h-6 w-6 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center font-mono-num">
                2
              </span>
              SOLVE PRACTICE PROBLEMS
            </div>
            <h2 className="text-base font-bold">Smart Question Bank</h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Check numerical answers with tolerance, compare solution methods, and auto-log mistakes.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <PenTool className="h-3.5 w-3.5" /> Start Drilling <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          href="/exams"
          className="surface-panel feature-card p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <span className="h-6 w-6 rounded-full bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center font-mono-num">
                3
              </span>
              TAKE PRC MOCK EXAM
            </div>
            <h2 className="text-base font-bold">Timed Board Exam Simulator</h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Formatted in classic Courier New exam typography with countdown timer &amp; instant GWA grading.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <ClipboardCheck className="h-3.5 w-3.5" /> Launch Exam <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>
      </section>

      {/* Clean 4-Metric Summary Strip */}
      <section className="surface-panel grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <div className="text-xs text-[var(--ink-muted)]">Total Study Time</div>
          <div className="mt-1 text-2xl font-bold font-mono-num">
            {(metrics.totalStudyMinutes / 60).toFixed(1)} hrs
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[var(--ink-muted)]">Lessons Completed</div>
          <div className="mt-1 text-2xl font-bold font-mono-num">
            {metrics.completedLessons} / {CELE_LESSONS.length}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[var(--ink-muted)]">Overall Accuracy</div>
          <div className="mt-1 text-2xl font-bold font-mono-num">
            {metrics.totalAttempts > 0 ? `${metrics.accuracy.toFixed(1)}%` : "—"}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[var(--ink-muted)]">Open Mistakes</div>
          <div className="mt-1 text-2xl font-bold font-mono-num text-amber-600">
            {state.mistakes.filter((m) => !m.resolved).length}
          </div>
        </div>
      </section>

      {/* Balanced 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="surface-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold">Subject Group Accuracy (%)</h2>
              <Link href="/progress" className="text-xs text-[var(--accent)] hover:underline">
                Full Analytics →
              </Link>
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectPerfData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface-panel p-5">
            <h2 className="text-sm font-bold mb-4">Weekly Study Minutes</h2>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="minutes" fill="#15803d" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                Formula of the Day · {formulaOfDay.examGroup}
              </span>
              <button
                type="button"
                onClick={() => toggleFavoriteFormula(formulaOfDay.id)}
                className={`p-1.5 rounded-lg border cursor-pointer ${
                  isFodSaved ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--ink-muted)]"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isFodSaved ? "currentColor" : "none"} />
              </button>
            </div>
            <h3 className="text-sm font-bold">{formulaOfDay.name}</h3>
            <MathBlock latex={formulaOfDay.latex} display copyable />
            <p className="text-xs text-[var(--ink-secondary)]">{formulaOfDay.application}</p>
          </div>

          {/* Recently Added Reviewers */}
          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Recently Added Reviewers</h2>
              <Link href="/materials" className="text-xs text-[var(--accent)] hover:underline">
                Open Library →
              </Link>
            </div>
            <div className="space-y-2">
              {recentReviewers.map((r) => (
                <Link
                  key={r.id}
                  href="/materials"
                  className="flex items-center justify-between gap-2 rounded-lg border p-2.5 bg-[var(--bg-canvas)] hover:border-[var(--accent)] transition-smooth text-xs"
                >
                  <span className="inline-flex items-center gap-2 font-medium truncate">
                    <FileText className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
                    <span className="truncate">{r.title}</span>
                  </span>
                  <span className="font-mono-num text-[10px] text-[var(--ink-muted)] shrink-0">
                    {r.examGroup}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Filipino CELE YouTube Channels */}
          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold inline-flex items-center gap-2">
                <Youtube className="h-4 w-4 text-red-600" /> Filipino CELE YouTube Channels
              </h2>
              <Link href="/subjects" className="text-xs text-[var(--accent)] hover:underline">
                By topic →
              </Link>
            </div>
            <div className="space-y-2">
              {FILIPINO_CE_CHANNELS.slice(0, 3).map((ch) => (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-lg border p-2.5 bg-[var(--bg-canvas)] hover:border-red-400 transition-smooth"
                >
                  <div className="text-xs font-semibold flex items-center gap-1.5 truncate">
                    <PlayCircle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                    <span className="truncate">{ch.name}</span>
                  </div>
                  <span className="shrink-0 text-[10px] font-mono-num text-[var(--ink-muted)]">
                    {ch.handle}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Feature Showcase Strip */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Explore CELE MASTERY Features</h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Tour all study, exam, calculator, game, and lifetime access modules.
            </p>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            View All Features <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/exams" className="surface-panel feature-card p-4 space-y-3">
            <MockExamsGraphic />
            <div className="px-1">
              <div className="text-sm font-bold">Courier New PRC Mock Exams</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                Timed PSAD, MSTC &amp; HGE simulations with instant GWA grading.
              </div>
            </div>
          </Link>

          <Link href="/calculators" className="surface-panel feature-card p-4 space-y-3">
            <CalculatorsGraphic />
            <div className="px-1">
              <div className="text-sm font-bold">17 Engineering Calculators</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                Beam SFD/BMD, NSCP RC Flexure, Mohr&apos;s Circle, Manning &amp; Soil Phase.
              </div>
            </div>
          </Link>

          <Link href="/games" className="surface-panel feature-card p-4 space-y-3">
            <ReviewGamesGraphic />
            <div className="px-1">
              <div className="text-sm font-bold">10 Interactive Review Games</div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                Formula Rush, Spot the Mistake, SM-2 Flashcards, Jeopardy &amp; Weakness Hunter.
              </div>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
