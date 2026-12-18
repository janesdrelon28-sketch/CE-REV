"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, TrendingUp, Award, BookOpen, RefreshCw } from "lucide-react";
import { computeReadinessMetrics, useCele } from "@/lib/storage";
import { CELE_PROBLEMS } from "@/data/problems";
import { getTopicById } from "@/data/curriculum";

export default function ProgressPage() {
  const { state, resolveMistake } = useCele();
  const metrics = useMemo(() => computeReadinessMetrics(state), [state]);

  const openMistakes = state.mistakes.filter((m) => !m.resolved);
  const resolvedMistakes = state.mistakes.filter((m) => m.resolved);

  const adaptiveAdvice = useMemo(() => {
    const items: string[] = [];
    if (metrics.mstcAcc > 0 && metrics.mstcAcc >= 85) {
      items.push("Strong MSTC accuracy (≥85%) — shift to Board Exam Level route curves & transportation drills.");
    } else if (metrics.mstcAcc > 0 && metrics.mstcAcc < 70) {
      items.push("MSTC accuracy is below 70% — review Surveying & Engineering Economy fundamentals before timed exams.");
    }
    if (metrics.hgeAcc > 0 && metrics.hgeAcc < 70) {
      items.push("HGE needs reinforcement — practice Soil Phase Relationships and Manning's Open Channel flow.");
    }
    if (metrics.psadAcc > 0 && metrics.psadAcc < 70) {
      items.push("PSAD accuracy is below 70% — revisit Beam Deflection prerequisites and NSCP 2015 RC Flexure.");
    }
    if (metrics.avgSolveTime > 120) {
      items.push(`Average solve time is ${metrics.avgSolveTime}s — run 'Solve Under Pressure' sprints to build CELE speed.`);
    }
    if (openMistakes.length > 0) {
      items.push(`You have ${openMistakes.length} unresolved mistake(s) — clear your Mistake Notebook before taking your next Mock Exam.`);
    }
    if (items.length === 0) {
      items.push("Start solving Practice Problems or take a diagnostic quiz to generate personalized adaptive recommendations.");
    }
    return items;
  }, [metrics, openMistakes.length]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Progress, Adaptive Analytics &amp; Mistake Notebook</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          Transparent readiness scoring, adaptive recommendations, achievements, and targeted mistake resolution.
        </p>
      </div>

      {/* Board Exam Readiness Breakdown */}
      <section className="surface-panel p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] inline-flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" /> Internal Board Exam Readiness Score
            </div>
            <div className="text-3xl font-bold font-mono-num mt-1">
              {metrics.readinessScore} <span className="text-base font-normal text-[var(--ink-muted)]">/ 100</span>
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-2xl">
              Calculated from: 40% PRC-weighted subject accuracy (MSTC 35% · HGE 30% · PSAD 35%) + 30% mock exam average + 15% lesson coverage + 15% study streak consistency.{" "}
              <strong>Disclaimer:</strong> This is an internal educational metric, not an official PRC passing prediction or guarantee.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: "MSTC (35%)", val: metrics.mstcAcc },
              { label: "HGE (30%)", val: metrics.hgeAcc },
              { label: "PSAD (35%)", val: metrics.psadAcc },
            ].map((s) => (
              <div key={s.label} className="rounded-lg border p-3 bg-[var(--bg-canvas)]">
                <div className="text-[11px] text-[var(--ink-muted)]">{s.label}</div>
                <div className="text-lg font-bold font-mono-num mt-0.5">{Math.round(s.val)}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Adaptive Recommendations */}
        <div className="rounded-lg border bg-[var(--bg-canvas)] p-4 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            Adaptive Next-Step Recommendations
          </div>
          <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
            {adaptiveAdvice.map((a, i) => (
              <li key={i}>• {a}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Achievements */}
      <section className="surface-panel p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-1.5">
          <Award className="h-4 w-4 text-amber-600" /> Achievements &amp; Mastery Badges ({state.achievements.length})
        </h2>
        {state.achievements.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">
            Earn 100 XP or maintain a 3-day study streak to unlock your first achievement badge.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {state.achievements.map((a) => (
              <span
                key={a}
                className="rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 px-3 py-1 text-xs font-semibold"
              >
                {a}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Mistake Notebook */}
      <section className="surface-panel p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Mistake Notebook ({openMistakes.length} Open · {resolvedMistakes.length} Resolved)
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Every missed practice problem is automatically logged here until you master and resolve it.
            </p>
          </div>
          <Link
            href="/games?game=weakness-hunter"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-3.5 py-2 text-xs font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Drill Mistakes in Weakness Hunter
          </Link>
        </div>

        {state.mistakes.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--ink-muted)]">
            No mistakes recorded yet. When you miss a problem in Practice mode, it appears here automatically.
          </div>
        ) : (
          <div className="space-y-3">
            {state.mistakes.map((m) => {
              const prob = CELE_PROBLEMS.find((p) => p.id === m.problemId);
              const topic = getTopicById(m.topicId);
              return (
                <div
                  key={m.id}
                  className={`rounded-lg border p-4 space-y-2 text-xs ${
                    m.resolved ? "opacity-60 bg-[var(--bg-canvas)]" : "bg-[var(--bg-surface)]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num font-bold text-[var(--accent)]">{m.examGroup}</span>
                      <span className="text-[var(--ink-muted)]">{topic?.name}</span>
                      <span className="rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 px-2 py-0.5 text-[10px]">
                        Missed {m.mistakeCount}×
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {prob && (
                        <Link
                          href={`/practice?id=${prob.id}`}
                          className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                        >
                          <BookOpen className="h-3.5 w-3.5" /> Retry
                        </Link>
                      )}
                      {!m.resolved ? (
                        <button
                          type="button"
                          onClick={() => resolveMistake(m.id)}
                          className="inline-flex items-center gap-1 rounded border px-2 py-1 hover:bg-[var(--bg-subtle)]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Mark Resolved
                        </button>
                      ) : (
                        <span className="text-emerald-600 font-semibold">Resolved</span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-[var(--ink-primary)]">
                    {prob?.statement || `Problem ID: ${m.problemId}`}
                  </p>
                  <div className="font-mono-num text-[var(--ink-muted)]">
                    Your Answer: {m.userAnswer || "(empty)"} · Correct Answer: {m.correctAnswer}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
