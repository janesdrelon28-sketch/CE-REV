"use client";

import React, { useEffect, useState } from "react";
import {
  Clock,
  Flag,
  Play,
  CheckCircle2,
  XCircle,
  Printer,
  ChevronLeft,
  ChevronRight,
  Award,
} from "lucide-react";
import { CELE_PROBLEMS } from "@/data/problems";
import { ExamGroup, Problem } from "@/types/cele";
import { useCele } from "@/lib/storage";

export default function ExamsPage() {
  const { state, recordExamAttempt, recordProblemAttempt } = useCele();

  const [phase, setPhase] = useState<"setup" | "running" | "results">("setup");
  const [mode, setMode] = useState<"Custom Quiz" | "PRC Mock Exam">("Custom Quiz");
  const [group, setGroup] = useState<ExamGroup | "ALL">("ALL");
  const [numQuestions, setNumQuestions] = useState(8);
  const [timeLimitMin, setTimeLimitMin] = useState(15);

  const [questions, setQuestions] = useState<Problem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [startedAt, setStartedAt] = useState(0);
  const [lastResult, setLastResult] = useState<{
    correct: number;
    incorrect: number;
    unanswered: number;
    scorePct: number;
    durationSeconds: number;
  } | null>(null);

  const startExam = (preset?: {
    title: string;
    grp: ExamGroup | "ALL";
    mins: number;
    m: "Custom Quiz" | "PRC Mock Exam";
  }) => {
    const targetGroup = preset ? preset.grp : group;
    const pool = CELE_PROBLEMS.filter((p) => targetGroup === "ALL" || p.examGroup === targetGroup);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(numQuestions, pool.length));
    setMode(preset ? preset.m : mode);
    setGroup(targetGroup);
    setQuestions(shuffled);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft((preset ? preset.mins : timeLimitMin) * 60);
    setStartedAt(Date.now());
    setPhase("running");
  };

  const finishExam = () => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const topicBreakdown: Record<string, { correct: number; total: number }> = {};

    for (const q of questions) {
      const ans = (answers[q.id] || "").trim();
      if (!topicBreakdown[q.topicId]) topicBreakdown[q.topicId] = { correct: 0, total: 0 };
      topicBreakdown[q.topicId].total += 1;

      if (!ans) {
        unanswered += 1;
      } else {
        let ok = false;
        if (q.options && q.options.length > 0) {
          ok = ans === q.correctAnswer;
        } else if (q.correctNumeric !== undefined) {
          const val = parseFloat(ans);
          const tol = (q.tolerancePct ?? state.profile.numericalTolerancePct) / 100;
          ok = Number.isFinite(val) && Math.abs(val - q.correctNumeric) <= Math.max(Math.abs(q.correctNumeric) * tol, 0.02);
        } else {
          ok = ans.toLowerCase() === q.correctAnswer.toLowerCase();
        }
        if (ok) {
          correct += 1;
          topicBreakdown[q.topicId].correct += 1;
        } else {
          incorrect += 1;
          recordProblemAttempt({
            problemId: q.id,
            subjectId: q.subjectId,
            topicId: q.topicId,
            examGroup: q.examGroup,
            correct: false,
            userAnswer: ans,
            correctAnswer: q.correctAnswer,
            timeSeconds: Math.max(10, Math.round((Date.now() - startedAt) / 1000 / Math.max(1, questions.length))),
          });
        }
      }
    }

    const total = Math.max(1, questions.length);
    const scorePct = (correct / total) * 100;
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    setLastResult({ correct, incorrect, unanswered, scorePct, durationSeconds });
    recordExamAttempt({
      mode,
      examGroup: group,
      title: `${mode} (${group})`,
      totalQuestions: questions.length,
      correctCount: correct,
      incorrectCount: incorrect,
      unansweredCount: unanswered,
      scorePct,
      durationSeconds,
      avgTimePerQuestion: Math.round(durationSeconds / total),
      topicBreakdown,
    });
    setPhase("results");
  };

  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          finishExam();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const formatClock = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h > 0 ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (phase === "setup") {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Quizzes &amp; PRC Mock Board Examination Engine</h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Official PRC CELE structure (PRC Res. No. 1 s. 2026): Day 1 PSAD (6 hrs, 35%), Day 2 AM MSTC (5 hrs, 35%), Day 2 PM HGE (4 hrs, 30%). Passing: GWA ≥ 70%, no subject &lt; 50%.
          </p>
        </div>

        {/* PRC Mock Presets */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "PSAD Mock Exam", grp: "PSAD" as const, mins: 360, note: "Day 1 · 6 hrs · 35% weight" },
            { title: "MSTC Mock Exam", grp: "MSTC" as const, mins: 300, note: "Day 2 AM · 5 hrs · 35% weight" },
            { title: "HGE Mock Exam", grp: "HGE" as const, mins: 240, note: "Day 2 PM · 4 hrs · 30% weight" },
          ].map((p) => (
            <div key={p.title} className="surface-panel p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-mono-num text-[var(--accent)] font-semibold">{p.note}</div>
                <h2 className="text-base font-bold mt-1">{p.title}</h2>
                <p className="text-xs text-[var(--ink-muted)] mt-1">
                  Timed board simulation using currently loaded {p.grp} items.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startExam({ title: p.title, grp: p.grp, mins: p.mins, m: "PRC Mock Exam" })}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold hover:opacity-90"
              >
                <Play className="h-3.5 w-3.5" /> Start Simulation
              </button>
            </div>
          ))}
        </section>

        {/* Custom Quiz Builder */}
        <section className="surface-panel p-6 space-y-4">
          <h2 className="text-base font-bold">Custom Quiz Builder</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Subject Group</label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value as ExamGroup | "ALL")}
                className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              >
                <option value="ALL">Mixed All CELE Subjects</option>
                <option value="MSTC">MSTC (35%)</option>
                <option value="HGE">HGE (30%)</option>
                <option value="PSAD">PSAD (35%)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Number of Questions</label>
              <input
                type="number"
                min={3}
                max={CELE_PROBLEMS.length}
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Time Limit (minutes)</label>
              <input
                type="number"
                min={1}
                max={360}
                value={timeLimitMin}
                onChange={(e) => setTimeLimitMin(Number(e.target.value))}
                className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => startExam()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-5 py-2.5 text-sm font-semibold hover:opacity-90"
          >
            <Play className="h-4 w-4" /> Launch Custom Quiz
          </button>
        </section>

        {/* Exam History */}
        <section className="surface-panel p-6 space-y-3">
          <h2 className="text-base font-bold">Examination History ({state.examAttempts.length})</h2>
          {state.examAttempts.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">No examination attempts recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b text-[var(--ink-muted)]">
                  <tr>
                    <th className="py-2 pr-4">Exam</th>
                    <th className="py-2 pr-4">Score</th>
                    <th className="py-2 pr-4">Correct / Total</th>
                    <th className="py-2 pr-4">Avg Time/Q</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {state.examAttempts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 pr-4 font-medium">{a.title}</td>
                      <td className="py-2.5 pr-4 font-mono-num font-bold">
                        <span className={a.scorePct >= 70 ? "text-emerald-600" : "text-amber-600"}>
                          {a.scorePct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 font-mono-num">
                        {a.correctCount} / {a.totalQuestions}
                      </td>
                      <td className="py-2.5 pr-4 font-mono-num">{a.avgTimePerQuestion}s</td>
                      <td className="py-2.5 text-[var(--ink-muted)]">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (phase === "running") {
    const q = questions[currentIdx];
    return (
      <div className="space-y-5 exam-courier">
        <div className="surface-panel p-4 flex flex-wrap items-center justify-between gap-3 border-2">
          <div className="text-sm font-bold uppercase tracking-wide">
            PRC CELE SIMULATION · {mode} ({group}) · ITEM {currentIdx + 1} OF {questions.length}
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 px-3 py-1 text-sm font-mono-num font-bold">
              <Clock className="h-4 w-4" /> {formatClock(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={finishExam}
              className="rounded-lg bg-emerald-600 text-white px-4 py-1.5 text-xs font-semibold hover:bg-emerald-700"
            >
              Submit Exam
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-9 surface-panel p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono-num text-[var(--accent)] font-semibold">
                {q.examGroup} · {q.difficulty} · {q.questionType}
              </span>
              <button
                type="button"
                onClick={() => setFlagged((f) => ({ ...f, [q.id]: !f[q.id] }))}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs ${
                  flagged[q.id] ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800" : ""
                }`}
              >
                <Flag className="h-3.5 w-3.5" /> {flagged[q.id] ? "Flagged" : "Flag"}
              </button>
            </div>

            <p className="text-base font-medium leading-relaxed">{q.statement}</p>

            {q.options && q.options.length > 0 ? (
              <div className="space-y-2">
                {q.options.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-3 rounded-lg border p-3.5 cursor-pointer ${
                      answers[q.id] === opt.id
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={answers[q.id] === opt.id}
                      onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt.id }))}
                    />
                    <span className="text-sm">
                      <strong className="mr-1.5">{opt.label}.</strong> {opt.text}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium mb-1">
                  Enter Numerical Answer ({q.unit || "value"})
                </label>
                <input
                  type="number"
                  step="any"
                  value={answers[q.id] || ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  className="w-full max-w-xs rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Question Palette */}
          <aside className="lg:col-span-3 surface-panel p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Question Navigation
            </div>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((item, idx) => {
                const answered = Boolean(answers[item.id]);
                const isFlag = Boolean(flagged[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-md border text-xs font-mono-num font-semibold relative ${
                      idx === currentIdx
                        ? "ring-2 ring-[var(--accent)]"
                        : answered
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-400"
                        : "bg-[var(--bg-canvas)]"
                    }`}
                  >
                    {idx + 1}
                    {isFlag && (
                      <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 exam-courier">
      <div className="surface-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[var(--accent)]">
            <Award className="h-4 w-4" /> Examination Report
          </div>
          <h1 className="text-2xl font-bold mt-1">
            Score: {lastResult?.scorePct.toFixed(1)}% ({lastResult?.correct}/{questions.length})
          </h1>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            Correct: {lastResult?.correct} · Incorrect: {lastResult?.incorrect} · Unanswered:{" "}
            {lastResult?.unanswered} · Time: {formatClock(lastResult?.durationSeconds || 0)}
          </p>
        </div>
        <div className="flex gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium"
          >
            <Printer className="h-3.5 w-3.5" /> Export Results PDF
          </button>
          <button
            type="button"
            onClick={() => setPhase("setup")}
            className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold"
          >
            New Exam
          </button>
        </div>
      </div>

      {/* Detailed Post-Exam Review with Answer Elimination */}
      <div className="space-y-3">
        {questions.map((q, idx) => {
          const userAns = answers[q.id] || "(Unanswered)";
          const tol = (q.tolerancePct ?? state.profile.numericalTolerancePct) / 100;
          const ok =
            q.options && q.options.length > 0
              ? userAns === q.correctAnswer
              : q.correctNumeric !== undefined &&
                Math.abs(parseFloat(userAns) - q.correctNumeric) <=
                  Math.max(Math.abs(q.correctNumeric) * tol, 0.02);
          return (
            <div key={q.id} className="surface-panel p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold">
                  Q{idx + 1} · {q.examGroup}
                </span>
                <span className={`inline-flex items-center gap-1 font-semibold ${ok ? "text-emerald-600" : "text-red-600"}`}>
                  {ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {ok ? "Correct" : "Incorrect"}
                </span>
              </div>
              <p className="text-sm text-[var(--ink-primary)]">{q.statement}</p>
              <div className="font-mono-num text-[var(--ink-muted)]">
                Your Answer: {userAns} | Correct: {q.correctNumeric ?? q.correctAnswer} {q.unit || ""}
              </div>
              <div className="text-[var(--ink-secondary)] pt-1 border-t">
                Principle: {q.engineeringPrinciple}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
