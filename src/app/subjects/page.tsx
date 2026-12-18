"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, GitBranch, PlayCircle, ShieldCheck, Youtube } from "lucide-react";
import { ALL_TOPICS, CELE_SUBJECTS, getTopicById } from "@/data/curriculum";
import { FILIPINO_CE_CHANNELS, getVideosForTopic } from "@/data/youtube";
import { useCele } from "@/lib/storage";

export default function SubjectsPage() {
  const { state } = useCele();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Official PRC Resolution No. 1 s. 2026
          </div>
          <h1 className="text-2xl font-bold mt-1">CELE Subjects &amp; Syllabus Coverage</h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Three official examination groups totaling 100% (GWA ≥ 70%, no rating below 50%).
          </p>
        </div>
      </div>

      {/* 3 Major Subject Groups */}
      <div className="space-y-4">
        {CELE_SUBJECTS.map((subject) => {
          const attempts = state.problemAttempts.filter((a) => a.examGroup === subject.examGroup);
          const acc =
            attempts.length > 0
              ? Math.round((attempts.filter((a) => a.correct).length / attempts.length) * 100)
              : null;

          return (
            <section key={subject.id} className="surface-panel p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#0B192C] dark:bg-blue-600 text-white px-2.5 py-0.5 text-xs font-mono-num font-semibold">
                      {subject.code} · {subject.prcWeightPct}%
                    </span>
                    <span className="text-xs text-[var(--ink-muted)] font-mono-num">
                      {subject.examScheduleNote}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold">{subject.name}</h2>
                  <p className="text-sm text-[var(--ink-secondary)]">{subject.description}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <div className="text-xs text-[var(--ink-muted)]">Accuracy</div>
                    <div className="text-lg font-bold font-mono-num">
                      {acc !== null ? `${acc}%` : "—"}
                    </div>
                  </div>
                  <Link
                    href={`/subjects/${subject.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--bg-subtle)] px-3.5 py-2 text-sm font-medium hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-smooth"
                  >
                    Open Subject <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t">
                {subject.topics.map((topic) => {
                  const vids = getVideosForTopic(topic.id);
                  return (
                    <div
                      key={topic.id}
                      className="rounded-xl border p-3.5 bg-[var(--bg-canvas)] space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold leading-snug">{topic.name}</span>
                          {topic.isOfficialPRC && (
                            <span
                              title="Official PRC Syllabus Topic"
                              className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                            >
                              PRC
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)] line-clamp-2">
                          {topic.subtopics.join(" · ")}
                        </div>
                      </div>
                      {vids.length > 0 && (
                        <div className="pt-2 border-t flex flex-wrap gap-1.5">
                          {vids.map((v) => (
                            <a
                              key={v.url}
                              href={v.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 px-2 py-0.5 text-[10px] font-medium hover:bg-red-100 dark:hover:bg-red-950/70 transition-smooth"
                            >
                              <PlayCircle className="h-3 w-3 shrink-0" />
                              {v.channelName}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Featured Filipino CE Board Exam YouTube Channels */}
      <section className="surface-panel p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Youtube className="h-5 w-5 text-red-600" />
          <h2 className="text-base font-bold">Verified Filipino CE Board Exam YouTube Channels</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FILIPINO_CE_CHANNELS.map((ch) => (
            <a
              key={ch.id}
              href={ch.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border p-4 bg-[var(--bg-canvas)] hover:border-red-400 transition-smooth flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold flex items-center gap-1.5">
                  <PlayCircle className="h-4 w-4 text-red-600 shrink-0" />
                  {ch.name}
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">{ch.specialty}</p>
              </div>
              <span className="shrink-0 text-[11px] font-mono-num text-[var(--ink-muted)]">
                {ch.handle}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Prerequisite Tracker DAG Overview */}
      <section className="surface-panel p-6 space-y-4">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="text-base font-bold">Learning Prerequisite Tracker</h2>
        </div>
        <p className="text-sm text-[var(--ink-secondary)]">
          Master foundational topics before advancing to Board Exam Level design modules.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {ALL_TOPICS.filter((t) => t.prerequisites.length > 0).map((topic) => {
            const prereqs = topic.prerequisites
              .map((pid) => getTopicById(pid))
              .filter(Boolean);
            return (
              <div key={topic.id} className="rounded-lg border p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[10px] text-[var(--accent)] font-semibold">
                    {topic.examGroup}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">{topic.difficulty}</span>
                </div>
                <div className="font-semibold text-sm">{topic.name}</div>
                <div className="text-[var(--ink-muted)] flex flex-wrap items-center gap-1.5 pt-1 border-t">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>Requires:</span>
                  {prereqs.map((p) => (
                    <span
                      key={p!.id}
                      className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] text-[var(--ink-primary)]"
                    >
                      {p!.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
