"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  Flame,
  PenTool,
  PlayCircle,
  Target,
  Youtube,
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

export default function DashboardPage() {
  const { state, hydrated, toggleFavoriteFormula } = useCele();
  const metrics = useMemo(() => computeReadinessMetrics(state), [state]);
  const formulaOfDay = useMemo(() => getFormulaOfTheDay(), []);

  const daysUntilExam = useMemo(() => {
    const diff = new Date(state.profile.targetExamDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  }, [state.profile.targetExamDate]);

  const weeklyData = useMemo(() => {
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
  }, [state.studySessions]);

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
    <div className="space-y-8">
      {/* Clean Hero Header */}
      <section className="surface-panel drafting-grid p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Target className="h-3.5 w-3.5" />
            PRC CELE Countdown · {daysUntilExam} Days Left
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to review, {state.profile.name}?
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            Follow the simple 3-step review loop below: study a topic with Filipino CELE video lectures, drill verified problems, then test yourself in the Courier New PRC Mock Exam.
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

      {/* Guided 3-Step Start Studying Flow (Eliminates Confusion) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href={`/lessons?id=${recommendedLesson.id}`}
          className="surface-panel p-5 hover:border-[var(--accent)] transition-smooth group flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--accent)]">
              <span className="h-6 w-6 rounded-full bg-[var(--accent-soft)] flex items-center justify-center font-mono-num">
                1
              </span>
              STUDY LESSON &amp; VIDEOS
            </div>
            <h2 className="text-base font-bold group-hover:text-[var(--accent)] transition-smooth">
              {recommendedLesson.title}
            </h2>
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
          className="surface-panel p-5 hover:border-[var(--accent)] transition-smooth group flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span className="h-6 w-6 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center font-mono-num">
                2
              </span>
              SOLVE PRACTICE PROBLEMS
            </div>
            <h2 className="text-base font-bold group-hover:text-[var(--accent)] transition-smooth">
              Interactive Problem Solver
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Check numerical answers, view step-by-step solutions, compare methods, and auto-log mistakes.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <PenTool className="h-3.5 w-3.5" /> Start Drilling <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          href="/exams"
          className="surface-panel p-5 hover:border-[var(--accent)] transition-smooth group flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <span className="h-6 w-6 rounded-full bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center font-mono-num">
                3
              </span>
              TAKE PRC MOCK EXAM
            </div>
            <h2 className="text-base font-bold group-hover:text-[var(--accent)] transition-smooth">
              Timed Board Exam Simulator
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Formatted in official Courier New exam typography with countdown timer &amp; instant GWA grading.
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
        {/* Left 7 Cols: Progress Charts */}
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
                  <Bar dataKey="accuracy" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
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

        {/* Right 5 Cols: Formula of the Day + Filipino CELE YouTube Channels */}
        <div className="lg:col-span-5 space-y-6">
          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                Formula of the Day · {formulaOfDay.examGroup}
              </span>
              <button
                type="button"
                onClick={() => toggleFavoriteFormula(formulaOfDay.id)}
                className={`p-1.5 rounded-lg border ${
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

          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold inline-flex items-center gap-2">
                <Youtube className="h-4 w-4 text-red-600" /> Top Filipino CELE YouTube Channels
              </h2>
              <Link href="/subjects" className="text-xs text-[var(--accent)] hover:underline">
                By topic →
              </Link>
            </div>
            <div className="space-y-2">
              {FILIPINO_CE_CHANNELS.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start justify-between gap-3 rounded-xl border p-3 bg-[var(--bg-canvas)] hover:border-red-400 transition-smooth"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <PlayCircle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                      <span className="truncate">{ch.name}</span>
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 line-clamp-1">
                      {ch.specialty}
                    </div>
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
    </div>
  );
}
