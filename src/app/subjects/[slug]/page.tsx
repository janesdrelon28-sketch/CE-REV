"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BookOpen, Calculator, PenTool, PlayCircle, Sigma } from "lucide-react";
import { getSubjectBySlug, getTopicById } from "@/data/curriculum";
import { CELE_LESSONS } from "@/data/lessons";
import { CELE_FORMULAS } from "@/data/formulas";
import { CELE_PROBLEMS } from "@/data/problems";
import { getVideosForTopic } from "@/data/youtube";
import { useCele } from "@/lib/storage";

export default function SubjectDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "mstc");
  const subject = getSubjectBySlug(slug);
  const { state } = useCele();

  if (!subject) {
    return (
      <div className="surface-panel p-8 text-center space-y-3">
        <h1 className="text-lg font-bold">Subject not found</h1>
        <Link href="/subjects" className="text-sm text-[var(--accent)] underline">
          Back to Subjects
        </Link>
      </div>
    );
  }

  const lessons = CELE_LESSONS.filter((l) => l.subjectId === subject.id);
  const formulas = CELE_FORMULAS.filter((f) => f.subjectId === subject.id);
  const problems = CELE_PROBLEMS.filter((p) => p.subjectId === subject.id);

  return (
    <div className="space-y-6">
      <Link
        href="/subjects"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all subjects
      </Link>

      <section className="surface-panel drafting-grid p-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[#0B192C] dark:bg-blue-600 text-white px-2.5 py-0.5 text-xs font-mono-num font-semibold">
            {subject.code} · {subject.prcWeightPct}% PRC Weight
          </span>
          <span className="text-xs text-[var(--ink-muted)]">{subject.examScheduleNote}</span>
        </div>
        <h1 className="text-2xl font-bold">{subject.name}</h1>
        <p className="text-sm text-[var(--ink-secondary)] max-w-3xl">{subject.description}</p>
        <div className="flex flex-wrap gap-2 pt-3">
          <Link
            href={`/practice?group=${subject.examGroup}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-3.5 py-2 text-xs font-medium"
          >
            <PenTool className="h-3.5 w-3.5" /> Practice {subject.examGroup} ({problems.length})
          </Link>
          <Link
            href={`/formulas?group=${subject.examGroup}`}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium"
          >
            <Sigma className="h-3.5 w-3.5" /> Formulas ({formulas.length})
          </Link>
          <Link
            href="/calculators"
            className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium"
          >
            <Calculator className="h-3.5 w-3.5" /> Calculators
          </Link>
        </div>
      </section>

      {/* Topic Hierarchy */}
      <div className="space-y-3">
        <h2 className="text-base font-bold">Topic Hierarchy ({subject.topics.length} Modules)</h2>
        {subject.topics.map((topic) => {
          const attempts = state.problemAttempts.filter((a) => a.topicId === topic.id);
          const acc =
            attempts.length > 0
              ? Math.round((attempts.filter((a) => a.correct).length / attempts.length) * 100)
              : null;
          const topicLessons = lessons.filter((l) => l.topicId === topic.id);

          return (
            <div key={topic.id} className="surface-panel p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-base">{topic.name}</h3>
                    <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium">
                      {topic.difficulty}
                    </span>
                    <span className="rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[11px]">
                      Official PRC
                    </span>
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] mt-1">
                    Est. {topic.estimatedHours}h · Priority: {topic.prcPriority}
                    {topic.prerequisites.length > 0 && (
                      <>
                        {" "}
                        · Prerequisites:{" "}
                        {topic.prerequisites
                          .map((pid) => getTopicById(pid)?.name)
                          .filter(Boolean)
                          .join(", ")}
                      </>
                    )}
                  </div>
                </div>
                <div className="text-sm font-mono-num font-semibold">
                  {acc !== null ? `${acc}% (${attempts.length} attempts)` : "Not tested yet"}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {topic.subtopics.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-md border px-2.5 py-1 text-xs text-[var(--ink-secondary)] bg-[var(--bg-canvas)]"
                  >
                    {sub}
                  </span>
                ))}
              </div>

              {getVideosForTopic(topic.id).length > 0 && (
                <div className="pt-2 border-t space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Filipino CELE YouTube Video Lectures
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {getVideosForTopic(topic.id).map((v) => (
                      <a
                        key={v.url}
                        href={v.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/60 transition-smooth"
                      >
                        <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{v.title}</span>
                        <span className="text-[10px] opacity-75">({v.channelName})</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {topicLessons.length > 0 && (
                <div className="pt-2 border-t flex flex-wrap gap-2">
                  {topicLessons.map((l) => (
                    <Link
                      key={l.id}
                      href={`/lessons?id=${l.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> Study Lesson: {l.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
