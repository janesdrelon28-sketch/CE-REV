"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Calculator,
  ClipboardCheck,
  Flame,
  AlertTriangle,
  Sigma,
  Sparkles,
  Target,
  Clock,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { computeReadinessMetrics, useCele } from "@/lib/storage";
import { getFormulaOfTheDay } from "@/data/formulas";
import { CELE_LESSONS } from "@/data/lessons";
import { MathBlock } from "@/components/MathBlock";

export default function DashboardPage() {
  const { state, hydrated, toggleFavoriteFormula } = useCele();
  const metrics = useMemo(() => computeReadinessMetrics(state), [state]);
  const formulaOfDay = useMemo(() => getFormulaOfTheDay(), []);

  const daysUntilExam = useMemo(() => {
    const diff = new Date(state.profile.targetExamDate).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 86400000));
  }, [state.profile.targetExamDate]);

  // Real 7-day study activity from stored sessions
  const weeklyData = useMemo(() => {
    const days: { day: string; date: string; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      const mins = state.studySessions
        .filter((s) => s.date === iso)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      days.push({ day: label, date: iso, minutes: mins });
    }
    return days;
  }, [state.studySessions]);

  const subjectPerfData = [
    { subject: "MSTC (35%)", accuracy: Math.round(metrics.mstcAcc), target: 70 },
    { subject: "HGE (30%)", accuracy: Math.round(metrics.hgeAcc), target: 70 },
    { subject: "PSAD (35%)", accuracy: Math.round(metrics.psadAcc), target: 70 },
  ];

  const examHistoryData = useMemo(
    () =>
      [...state.examAttempts]
        .reverse()
        .slice(-8)
        .map((e, i) => ({
          name: `#${i + 1}`,
          score: Math.round(e.scorePct),
        })),
    [state.examAttempts]
  );

  const unresolvedMistakes = state.mistakes.filter((m) => !m.resolved).length;
  const recommendedLesson =
    CELE_LESSONS.find((l) => !state.lessonMeta[l.id]?.completed) || CELE_LESSONS[0];
  const isFodSaved = state.favoriteFormulaIds.includes(formulaOfDay.id);

  if (!hydrated) {
    return <div className="p-8 text-sm text-[var(--ink-muted)]">Loading CELE MASTERY workspace…</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header Banner — Asymmetric Editorial Split */}
      <section className="surface-panel drafting-grid p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Target className="h-3.5 w-3.5" />
            PRC CELE Preparation Command Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {state.profile.name}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            Every metric below reflects your real stored study activity. Target exam date:{" "}
            <span className="font-mono-num font-semibold text-[var(--ink-primary)]">
              {state.profile.targetExamDate}
            </span>{" "}
            ({daysUntilExam} days remaining).
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0 border-t lg:border-t-0 lg:border-l pt-4 lg:pt-0 lg:pl-6">
          <div>
            <div className="text-xs text-[var(--ink-muted)] uppercase tracking-wider font-medium">
              Internal Readiness
            </div>
            <div className="text-3xl font-bold font-mono-num text-[var(--accent)]">
              {metrics.readinessScore}
              <span className="text-base font-normal text-[var(--ink-muted)]">/100</span>
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] max-w-[180px]">
              Internal study metric — not an official PRC passing prediction.
            </div>
          </div>
          <div className="h-12 w-px bg-[var(--border)]" />
          <div>
            <div className="text-xs text-[var(--ink-muted)] uppercase tracking-wider font-medium">
              Study Streak
            </div>
            <div className="text-2xl font-bold font-mono-num inline-flex items-center gap-1.5">
              <Flame className="h-5 w-5 text-amber-600" />
              {state.streakDays}d
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] font-mono-num">
              {state.xp} XP earned
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics Strip (No nested cards — clean segmented architectural bar) */}
      <section className="surface-panel grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y md:divide-y-0 md:divide-x">
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Study Time</div>
          <div className="mt-1 text-xl font-bold font-mono-num">
            {(metrics.totalStudyMinutes / 60).toFixed(1)}h
          </div>
          <div className="text-[11px] text-[var(--ink-muted)]">
            Goal: {(state.profile.dailyStudyGoalMinutes / 60).toFixed(1)}h/day
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Lessons Done</div>
          <div className="mt-1 text-xl font-bold font-mono-num">
            {metrics.completedLessons}/{CELE_LESSONS.length}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)]">Verified + Imported</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Questions Answered</div>
          <div className="mt-1 text-xl font-bold font-mono-num">{metrics.totalAttempts}</div>
          <div className="text-[11px] text-[var(--ink-muted)]">
            {metrics.correctAttempts} correct
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Overall Accuracy</div>
          <div className="mt-1 text-xl font-bold font-mono-num">
            {metrics.totalAttempts > 0 ? `${metrics.accuracy.toFixed(1)}%` : "—"}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)]">PRC GWA target ≥ 70%</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Avg Solve Time</div>
          <div className="mt-1 text-xl font-bold font-mono-num">
            {metrics.avgSolveTime > 0 ? `${metrics.avgSolveTime}s` : "—"}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)]">Per problem attempt</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Open Mistakes</div>
          <div className="mt-1 text-xl font-bold font-mono-num text-amber-600">
            {unresolvedMistakes}
          </div>
          <Link href="/progress" className="text-[11px] text-[var(--accent)] hover:underline">
            Review mistakes →
          </Link>
        </div>
      </section>

      {/* Quick Actions Bar */}
      <section className="flex flex-wrap gap-2">
        <Link
          href={`/lessons?id=${recommendedLesson.id}`}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:opacity-90 transition-smooth"
        >
          <BookOpen className="h-4 w-4" /> Continue Studying
        </Link>
        <Link
          href="/practice"
          className="inline-flex items-center gap-2 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)] transition-smooth"
        >
          <Sparkles className="h-4 w-4 text-[var(--accent)]" /> Random Problem
        </Link>
        <Link
          href="/exams"
          className="inline-flex items-center gap-2 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)] transition-smooth"
        >
          <ClipboardCheck className="h-4 w-4 text-[var(--accent)]" /> Mock Board Exam
        </Link>
        <Link
          href="/calculators"
          className="inline-flex items-center gap-2 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)] transition-smooth"
        >
          <Calculator className="h-4 w-4 text-[var(--accent)]" /> Engineering Calculators
        </Link>
        <Link
          href="/formulas"
          className="inline-flex items-center gap-2 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)] transition-smooth"
        >
          <Sigma className="h-4 w-4 text-[var(--accent)]" /> Saved Formulas ({state.favoriteFormulaIds.length})
        </Link>
        <Link
          href="/games?game=daily-challenge"
          className="inline-flex items-center gap-2 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--bg-subtle)] transition-smooth"
        >
          <Flame className="h-4 w-4 text-amber-600" /> Daily Challenge
        </Link>
      </section>

      {/* Main 2-Column Asymmetric Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 cols: Charts & Topic Heatmap */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Weekly Study Activity */}
            <div className="surface-panel p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold">Weekly Study Activity (min)</h2>
                <Clock className="h-4 w-4 text-[var(--ink-muted)]" />
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="minutes" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Subject Performance */}
            <div className="surface-panel p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold">CELE Group Accuracy (%)</h2>
                <span className="text-xs text-[var(--ink-muted)]">Target ≥ 70%</span>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectPerfData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="accuracy" fill="#15803d" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Topic Mastery Heatmap */}
          <div className="surface-panel p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">PRC CELE Topic Mastery Heatmap</h2>
              <Link href="/subjects" className="text-xs text-[var(--accent)] hover:underline">
                Full syllabus →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {metrics.topicStats.map(({ topic, attempts, accuracy }) => {
                const bg =
                  attempts === 0
                    ? "bg-[var(--bg-subtle)] text-[var(--ink-muted)]"
                    : accuracy! >= 80
                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
                    : accuracy! >= 60
                    ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800"
                    : "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800";
                return (
                  <Link
                    key={topic.id}
                    href={`/subjects/${topic.subjectId}`}
                    className={`rounded-lg border p-2.5 text-xs transition-smooth hover:opacity-90 ${bg}`}
                  >
                    <div className="font-mono-num text-[10px] uppercase opacity-75">
                      {topic.examGroup}
                    </div>
                    <div className="font-medium line-clamp-2 mt-0.5">{topic.name}</div>
                    <div className="mt-1 font-mono-num text-[11px]">
                      {attempts === 0 ? "Not started" : `${Math.round(accuracy!)}% (${attempts})`}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Exam History Trend */}
          <div className="surface-panel p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">Examination Score History</h2>
              <Link href="/exams" className="text-xs text-[var(--accent)] hover:underline">
                Take an exam →
              </Link>
            </div>
            {examHistoryData.length === 0 ? (
              <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
                No completed quizzes or mock exams yet. Complete your first exam in{" "}
                <Link href="/exams" className="text-[var(--accent)] underline">
                  Quizzes & Mock Exams
                </Link>{" "}
                to plot your trend.
              </div>
            ) : (
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={examHistoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#1d4ed8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Right 4 cols: Formula of the Day, Recommendations, Recent Activity */}
        <div className="lg:col-span-4 space-y-6">
          {/* Formula of the Day */}
          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Formula of the Day · {formulaOfDay.examGroup}
              </span>
              <button
                type="button"
                onClick={() => toggleFavoriteFormula(formulaOfDay.id)}
                className={`p-1.5 rounded-md border ${
                  isFodSaved
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
                }`}
                title="Bookmark formula"
              >
                <Bookmark className="h-3.5 w-3.5" fill={isFodSaved ? "currentColor" : "none"} />
              </button>
            </div>
            <h3 className="text-sm font-semibold">{formulaOfDay.name}</h3>
            <MathBlock latex={formulaOfDay.latex} display copyable />
            <p className="text-xs text-[var(--ink-secondary)]">{formulaOfDay.application}</p>
            <div className="text-[11px] text-[var(--ink-muted)]">
              Example: {formulaOfDay.exampleProblem}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] border-t pt-2">
              Source: {formulaOfDay.sourceRef}
            </div>
          </div>

          {/* Daily Recommendations */}
          <div className="surface-panel p-5 space-y-3">
            <h2 className="text-sm font-semibold">Daily Adaptive Recommendations</h2>
            <div className="space-y-2.5 text-sm">
              <Link
                href={`/lessons?id=${recommendedLesson.id}`}
                className="flex items-start justify-between gap-2 rounded-lg border p-3 hover:bg-[var(--bg-subtle)] transition-smooth"
              >
                <div>
                  <div className="text-[11px] uppercase font-medium text-[var(--accent)]">
                    Recommended Lesson
                  </div>
                  <div className="font-medium text-xs mt-0.5">{recommendedLesson.title}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] mt-1" />
              </Link>

              <Link
                href={`/subjects/${metrics.weakestTopic.subjectId}`}
                className="flex items-start justify-between gap-2 rounded-lg border p-3 hover:bg-[var(--bg-subtle)] transition-smooth"
              >
                <div>
                  <div className="text-[11px] uppercase font-medium text-amber-600 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Focus Priority Topic
                  </div>
                  <div className="font-medium text-xs mt-0.5">{metrics.weakestTopic.name}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] mt-1" />
              </Link>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="surface-panel p-5 space-y-3">
            <h2 className="text-sm font-semibold">Recent Activity</h2>
            {state.studySessions.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                No study activity logged yet. Solve a problem, complete a lesson, or run a focus session to start tracking.
              </p>
            ) : (
              <ul className="space-y-2">
                {state.studySessions
                  .slice(-6)
                  .reverse()
                  .map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-2 text-xs border-b pb-2 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{s.label}</span>
                      </div>
                      <span className="font-mono-num text-[var(--accent)] shrink-0">
                        +{s.xpEarned} XP
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
