"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Flag,
  Highlighter,
  Printer,
  Search,
  Maximize2,
  Minimize2,
  Calculator,
  BookOpen,
  PlayCircle,
  Youtube,
} from "lucide-react";
import { CELE_LESSONS } from "@/data/lessons";
import { getVideosForTopic } from "@/data/youtube";
import { useCele } from "@/lib/storage";
import { MathBlock } from "@/components/MathBlock";

function LessonsContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") || CELE_LESSONS[0].id;
  const { state, updateLessonMeta } = useCele();

  const [selectedId, setSelectedId] = useState(initialId);
  const [groupFilter, setGroupFilter] = useState<"ALL" | "MSTC" | "HGE" | "PSAD">("ALL");
  const [inLessonSearch, setInLessonSearch] = useState("");
  const [focusMode, setFocusMode] = useState(false);
  const [highlightInput, setHighlightInput] = useState("");

  const filteredLessons = useMemo(
    () =>
      CELE_LESSONS.filter((l) => groupFilter === "ALL" || l.examGroup === groupFilter),
    [groupFilter]
  );

  useEffect(() => {
    if (filteredLessons.length > 0 && !filteredLessons.some((l) => l.id === selectedId)) {
      setSelectedId(filteredLessons[0].id);
    }
  }, [filteredLessons, selectedId]);

  const lesson =
    CELE_LESSONS.find((l) => l.id === selectedId) || filteredLessons[0] || CELE_LESSONS[0];
  const meta = state.lessonMeta[lesson.id] || {
    completed: false,
    bookmarked: false,
    flaggedDifficult: false,
    highlights: [],
    personalNote: "",
  };

  const addHighlight = () => {
    const t = highlightInput.trim();
    if (!t) return;
    updateLessonMeta(lesson.id, { highlights: [...meta.highlights, t] });
    setHighlightInput("");
  };

  return (
    <div className="space-y-6">
      {!focusMode && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
          <div>
            <h1 className="text-2xl font-bold">Interactive Lessons &amp; Reviewers</h1>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              Structured 18-part Civil Engineering lessons with KaTeX derivations, highlights, notes, and printable PDF export.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(["ALL", "MSTC", "HGE", "PSAD"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-smooth ${
                  groupFilter === g
                    ? "bg-[#0B192C] dark:bg-blue-600 text-white border-transparent"
                    : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Lesson Selector + Collapsible TOC */}
        {!focusMode && (
          <aside className="lg:col-span-3 space-y-4 no-print">
            <div className="surface-panel p-3 space-y-1.5">
              <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Available Lessons ({filteredLessons.length})
              </div>
              {filteredLessons.map((l) => {
                const m = state.lessonMeta[l.id];
                const active = l.id === lesson.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedId(l.id)}
                    className={`w-full text-left rounded-lg p-2.5 text-xs transition-smooth ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                        : "hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono-num text-[10px]">{l.examGroup}</span>
                      <div className="flex items-center gap-1">
                        {m?.completed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                        {m?.bookmarked && <Bookmark className="h-3 w-3 text-amber-600" fill="currentColor" />}
                      </div>
                    </div>
                    <div className="mt-0.5 line-clamp-2">{l.title}</div>
                  </button>
                );
              })}
            </div>

            <div className="surface-panel p-4 space-y-2 text-xs">
              <div className="font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Table of Contents
              </div>
              <ul className="space-y-1.5 text-[var(--ink-secondary)]">
                <li><a href="#sec-overview" className="hover:text-[var(--accent)]">1. Overview &amp; Explanation</a></li>
                <li><a href="#sec-defs" className="hover:text-[var(--accent)]">2. Definitions &amp; Concepts</a></li>
                <li><a href="#sec-equations" className="hover:text-[var(--accent)]">3. Equations &amp; Breakdown</a></li>
                <li><a href="#sec-examples" className="hover:text-[var(--accent)]">4. Worked Examples</a></li>
                <li><a href="#sec-mistakes" className="hover:text-[var(--accent)]">5. Common Mistakes &amp; Exam Tips</a></li>
                <li><a href="#sec-notes" className="hover:text-[var(--accent)]">6. Personal Notes &amp; Highlights</a></li>
              </ul>
            </div>
          </aside>
        )}

        {/* Main Lesson Reader */}
        <article className={`${focusMode ? "lg:col-span-12 max-w-4xl mx-auto w-full" : "lg:col-span-9"} space-y-6`}>
          <div className="surface-panel p-6 space-y-5">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 no-print">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#0B192C] dark:bg-blue-600 text-white px-2.5 py-0.5 text-xs font-mono-num font-semibold">
                  {lesson.examGroup}
                </span>
                <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-medium">
                  {lesson.provenance}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateLessonMeta(lesson.id, { completed: !meta.completed })}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    meta.completed
                      ? "bg-emerald-600 text-white border-transparent"
                      : "hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {meta.completed ? "Completed" : "Mark Complete"}
                </button>
                <button
                  type="button"
                  onClick={() => updateLessonMeta(lesson.id, { bookmarked: !meta.bookmarked })}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs ${
                    meta.bookmarked ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300" : "hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" /> Bookmark
                </button>
                <button
                  type="button"
                  onClick={() => updateLessonMeta(lesson.id, { flaggedDifficult: !meta.flaggedDifficult })}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs ${
                    meta.flaggedDifficult ? "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300" : "hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" /> Difficult
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs hover:bg-[var(--bg-subtle)]"
                >
                  <Printer className="h-3.5 w-3.5" /> Export PDF
                </button>
                <button
                  type="button"
                  onClick={() => setFocusMode((f) => !f)}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs hover:bg-[var(--bg-subtle)]"
                >
                  {focusMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  {focusMode ? "Exit Focus" : "Focus"}
                </button>
              </div>
            </div>

            {/* In-lesson Search */}
            <div className="flex items-center gap-2 rounded-lg border px-3 py-1.5 bg-[var(--bg-canvas)] no-print">
              <Search className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={inLessonSearch}
                onChange={(e) => setInLessonSearch(e.target.value)}
                placeholder="Filter or search within this lesson…"
                className="flex-1 bg-transparent text-xs outline-none"
              />
            </div>

            {/* Title & Overview */}
            <section id="sec-overview" className="space-y-3">
              <h2 className="text-2xl font-bold">{lesson.title}</h2>
              <p className="text-sm font-medium text-[var(--ink-secondary)] leading-relaxed">
                {lesson.overview}
              </p>
              <div className="space-y-2.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
                {lesson.detailedExplanation
                  .filter((p) => !inLessonSearch || p.toLowerCase().includes(inLessonSearch.toLowerCase()))
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
            </section>

            {/* Definitions & Fundamental Concepts */}
            <section id="sec-defs" className="space-y-3 pt-4 border-t">
              <h3 className="text-base font-bold">Key Definitions &amp; Fundamental Concepts</h3>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lesson.definitions.map((d) => (
                  <div key={d.term} className="rounded-lg border p-3.5 bg-[var(--bg-canvas)]">
                    <dt className="text-xs font-bold text-[var(--ink-primary)]">{d.term}</dt>
                    <dd className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">{d.definition}</dd>
                  </div>
                ))}
              </dl>
              <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--ink-secondary)]">
                {lesson.fundamentalConcepts.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </section>

            {/* Governing Equations */}
            <section id="sec-equations" className="space-y-3 pt-4 border-t">
              <h3 className="text-base font-bold">Governing Equations &amp; Breakdown</h3>
              <div className="space-y-3">
                {lesson.equations.map((eq, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{eq.name}</span>
                      <span className="font-mono-num text-[var(--ink-muted)]">Units: {eq.units}</span>
                    </div>
                    <MathBlock latex={eq.latex} display copyable />
                    <p className="text-xs text-[var(--ink-secondary)]">{eq.breakdown}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border p-3.5 bg-[var(--bg-canvas)] text-xs space-y-1">
                <div className="font-semibold">Assumptions &amp; Limitations</div>
                {lesson.assumptionsAndLimitations.map((a, i) => (
                  <div key={i} className="text-[var(--ink-secondary)]">• {a}</div>
                ))}
              </div>
            </section>

            {/* Worked Examples */}
            <section id="sec-examples" className="space-y-4 pt-4 border-t">
              <h3 className="text-base font-bold">Worked Engineering Examples</h3>
              {lesson.workedExamples.map((ex, i) => (
                <div key={i} className="rounded-lg border p-5 bg-[var(--bg-canvas)] space-y-3">
                  <div className="font-semibold text-sm">{ex.title}</div>
                  <p className="text-sm text-[var(--ink-secondary)]">{ex.statement}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ex.given.map((g, idx) => (
                      <span key={idx} className="rounded bg-[var(--bg-surface)] border px-2 py-0.5 text-xs font-mono-num">
                        {g}
                      </span>
                    ))}
                  </div>
                  <div className="space-y-2.5 pt-2">
                    {ex.steps.map((st, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="text-xs font-semibold">
                          Step {idx + 1}: {st.label}
                        </div>
                        {st.equation && <MathBlock latex={st.equation} display />}
                        <div className="text-xs text-[var(--ink-secondary)]">{st.explanation}</div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 px-3.5 py-2 text-xs font-semibold font-mono-num">
                    Final Answer: {ex.finalAnswer} {ex.units}
                  </div>
                </div>
              ))}
            </section>

            {/* Common Mistakes & Exam Tips */}
            <section id="sec-mistakes" className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-300">
                  Common Board Exam Mistakes
                </h4>
                <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
                  {lesson.commonMistakes.map((m, i) => (
                    <li key={i}>• {m}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  CELE Examination Tips
                </h4>
                <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
                  {lesson.examTips.map((t, i) => (
                    <li key={i}>• {t}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Recommended Filipino CELE YouTube Lectures */}
            {getVideosForTopic(lesson.topicId).length > 0 && (
              <section className="pt-4 border-t space-y-2.5 no-print">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Youtube className="h-4 w-4 text-red-600" /> Watch Filipino CE Board Exam Video Lectures
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {getVideosForTopic(lesson.topicId).map((v) => (
                    <a
                      key={v.url}
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/30 p-3.5 hover:border-red-400 transition-smooth flex items-start gap-2.5"
                    >
                      <PlayCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[var(--ink-primary)]">{v.title}</div>
                        <div className="text-[11px] text-red-700 dark:text-red-300 mt-0.5">
                          {v.channelName} ({v.channelHandle})
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Linked Calculators & Source Reference */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t text-xs text-[var(--ink-muted)]">
              <div>Source Reference: {lesson.sourceRef}</div>
              <div className="flex items-center gap-2 no-print">
                <Link
                  href="/calculators"
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                >
                  <Calculator className="h-3.5 w-3.5" /> Open Linked Calculators
                </Link>
                <Link
                  href={`/practice?group=${lesson.examGroup}`}
                  className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Practice Related Problems
                </Link>
              </div>
            </div>

            {/* Previous / Next Lesson Navigation */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t no-print">
              {(() => {
                const idx = CELE_LESSONS.findIndex((l) => l.id === lesson.id);
                const prev = idx > 0 ? CELE_LESSONS[idx - 1] : null;
                const next = idx < CELE_LESSONS.length - 1 ? CELE_LESSONS[idx + 1] : null;
                return (
                  <>
                    {prev ? (
                      <button
                        type="button"
                        onClick={() => setSelectedId(prev.id)}
                        className="rounded-lg border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        ← Previous: {prev.title.slice(0, 32)}…
                      </button>
                    ) : <span />}
                    {next && (
                      <button
                        type="button"
                        onClick={() => setSelectedId(next.id)}
                        className="rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white px-3.5 py-2 text-xs font-semibold hover:opacity-90 cursor-pointer"
                      >
                        Next: {next.title.slice(0, 32)}… →
                      </button>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Personal Highlights & Notes */}
            <section id="sec-notes" className="pt-4 border-t space-y-3 no-print">
              <h3 className="text-sm font-bold flex items-center gap-1.5">
                <Highlighter className="h-4 w-4 text-amber-600" /> Personal Highlights &amp; Study Notes
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={highlightInput}
                  onChange={(e) => setHighlightInput(e.target.value)}
                  placeholder="Save a key takeaway or highlighted quote from this lesson…"
                  className="flex-1 rounded-lg border bg-[var(--bg-canvas)] px-3 py-1.5 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={addHighlight}
                  className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-3 py-1.5 text-xs font-medium"
                >
                  Save Highlight
                </button>
              </div>
              {meta.highlights.length > 0 && (
                <div className="space-y-1.5">
                  {meta.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="rounded-md bg-amber-100/70 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 px-3 py-1.5 text-xs"
                    >
                      {h}
                    </div>
                  ))}
                </div>
              )}
              <textarea
                rows={4}
                value={meta.personalNote}
                onChange={(e) => updateLessonMeta(lesson.id, { personalNote: e.target.value })}
                placeholder="Write your personal notes for this lesson (auto-saved)…"
                className="w-full rounded-lg border bg-[var(--bg-canvas)] p-3 text-xs outline-none"
              />
            </section>
          </div>
        </article>
      </div>
    </div>
  );
}

export default function LessonsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--ink-muted)]">Loading lessons…</div>}>
      <LessonsContent />
    </Suspense>
  );
}
