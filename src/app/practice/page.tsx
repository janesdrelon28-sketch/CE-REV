"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  Shuffle,
  Eye,
  GitCompare,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { CELE_PROBLEMS, generateParametricProblem } from "@/data/problems";
import { Problem } from "@/types/cele";
import { useCele } from "@/lib/storage";
import { MathBlock } from "@/components/MathBlock";

function PracticeContent() {
  const searchParams = useSearchParams();
  const initGroup = (searchParams.get("group") as "ALL" | "MSTC" | "HGE" | "PSAD") || "ALL";
  const initId = searchParams.get("id");

  const { state, recordProblemAttempt } = useCele();
  const [group, setGroup] = useState<"ALL" | "MSTC" | "HGE" | "PSAD">(initGroup);
  const [difficulty, setDifficulty] = useState<string>("ALL");
  const [activeProblem, setActiveProblem] = useState<Problem>(
    () => CELE_PROBLEMS.find((p) => p.id === initId) || CELE_PROBLEMS[0]
  );

  const [selectedOption, setSelectedOption] = useState<string>("");
  const [numericInput, setNumericInput] = useState<string>("");
  const [unitInput, setUnitInput] = useState<string>("");
  const [hintIdx, setHintIdx] = useState<number>(0);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());

  const filtered = useMemo(
    () =>
      CELE_PROBLEMS.filter(
        (p) =>
          (group === "ALL" || p.examGroup === group) &&
          (difficulty === "ALL" || p.difficulty === difficulty)
      ),
    [group, difficulty]
  );

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((p) => p.id === activeProblem.id)) {
      loadProblem(filtered[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, difficulty]);

  const loadProblem = (p: Problem) => {
    setActiveProblem(p);
    setSelectedOption("");
    setNumericInput("");
    setUnitInput(p.unit || "");
    setHintIdx(0);
    setSubmitted(false);
    setIsCorrect(false);
    setRevealed(false);
    setStartedAt(Date.now());
  };

  const handleGenerateRandom = () => {
    const pool = filtered.length > 0 ? filtered : CELE_PROBLEMS;
    const base = pool[Math.floor(Math.random() * pool.length)];
    const generated = base.parametricTemplate ? generateParametricProblem(base) : base;
    loadProblem(generated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    let correct = false;
    let userAnswer = "";

    if (activeProblem.options && activeProblem.options.length > 0) {
      userAnswer = selectedOption;
      correct = selectedOption === activeProblem.correctAnswer;
    } else if (activeProblem.correctNumeric !== undefined) {
      const val = parseFloat(numericInput);
      userAnswer = `${numericInput} ${unitInput}`.trim();
      const tol = (activeProblem.tolerancePct ?? state.profile.numericalTolerancePct) / 100;
      const expected = activeProblem.correctNumeric;
      if (Number.isFinite(val)) {
        const diff = Math.abs(val - expected);
        const allowed = Math.max(Math.abs(expected) * tol, 0.02);
        correct = diff <= allowed;
      }
    } else {
      userAnswer = numericInput.trim();
      correct = userAnswer.toLowerCase() === activeProblem.correctAnswer.toLowerCase();
    }

    setSubmitted(true);
    setIsCorrect(correct);
    setRevealed(true);

    recordProblemAttempt({
      problemId: activeProblem.id,
      subjectId: activeProblem.subjectId,
      topicId: activeProblem.topicId,
      examGroup: activeProblem.examGroup,
      correct,
      userAnswer,
      correctAnswer: activeProblem.correctAnswer,
      timeSeconds: elapsed,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Interactive Engineering Problem Solving</h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Verified numerical validation (±{state.profile.numericalTolerancePct}% tolerance), Answer Elimination, Solution Comparisons, and Random Parametric Generator.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerateRandom}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold hover:opacity-90 transition-smooth"
        >
          <Shuffle className="h-3.5 w-3.5" /> Random Problem Generator
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(["ALL", "MSTC", "HGE", "PSAD"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
              group === g
                ? "bg-[#0B192C] dark:bg-blue-600 text-white border-transparent"
                : "bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
            }`}
          >
            {g}
          </button>
        ))}
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-lg border bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
        >
          <option value="ALL">All Difficulties</option>
          <option value="Basic">Basic</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
          <option value="Board Exam Level">Board Exam Level</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Problem List */}
        <aside className="lg:col-span-4 space-y-2">
          {filtered.map((p) => {
            const solved = state.solvedProblemIds.includes(p.id);
            const active = p.id === activeProblem.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => loadProblem(p)}
                className={`w-full text-left surface-panel p-3.5 transition-smooth ${
                  active ? "ring-2 ring-[var(--accent)]" : "hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono-num font-semibold text-[var(--accent)]">
                    {p.examGroup} · {p.questionType}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[var(--ink-muted)]">{p.difficulty}</span>
                    {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                  </div>
                </div>
                <p className="text-xs mt-1.5 line-clamp-2 text-[var(--ink-primary)]">
                  {p.statement}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Right Problem Workbench */}
        <section className="lg:col-span-8 space-y-5">
          <div className="surface-panel p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#0B192C] dark:bg-blue-600 text-white px-2 py-0.5 text-xs font-mono-num font-semibold">
                  {activeProblem.examGroup}
                </span>
                <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs">
                  {activeProblem.difficulty}
                </span>
                <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs">
                  {activeProblem.questionType}
                </span>
              </div>
              {activeProblem.parametricTemplate && (
                <button
                  type="button"
                  onClick={() => loadProblem(generateParametricProblem(activeProblem))}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" /> New Numbers
                </button>
              )}
            </div>

            <div className="space-y-3">
              <p className="text-base font-medium leading-relaxed">{activeProblem.statement}</p>
              <div className="flex flex-wrap gap-2">
                {activeProblem.given.map((g, i) => (
                  <span
                    key={i}
                    className="rounded-md border bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-mono-num"
                  >
                    {g}
                  </span>
                ))}
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                <span className="font-semibold text-[var(--ink-primary)]">Required:</span>{" "}
                {activeProblem.required}
              </div>
            </div>

            {/* Answer Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {activeProblem.options && activeProblem.options.length > 0 ? (
                <div className="space-y-2">
                  {activeProblem.options.map((opt) => {
                    const chosen = selectedOption === opt.id;
                    const isRightOpt = opt.id === activeProblem.correctAnswer;
                    let style = "border bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)]";
                    if (submitted) {
                      if (isRightOpt) {
                        style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40";
                      } else if (chosen && !isRightOpt) {
                        style = "border-red-500 bg-red-50 dark:bg-red-950/40";
                      }
                    } else if (chosen) {
                      style = "border-[var(--accent)] bg-[var(--accent-soft)]";
                    }
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-3 rounded-lg p-3.5 cursor-pointer transition-smooth ${style}`}
                      >
                        <input
                          type="radio"
                          name="option"
                          value={opt.id}
                          checked={chosen}
                          disabled={submitted}
                          onChange={() => setSelectedOption(opt.id)}
                          className="mt-0.5"
                        />
                        <div className="flex-1 text-sm">
                          <span className="font-semibold mr-2">{opt.label}.</span>
                          {opt.text}
                          {submitted && (
                            <div className="mt-1.5 text-xs text-[var(--ink-secondary)] border-t pt-1.5">
                              <span className="font-semibold">Elimination Note:</span>{" "}
                              {opt.eliminationReason}
                              {opt.commonMisconception && (
                                <span className="block text-amber-700 dark:text-amber-300 mt-0.5">
                                  Misconception: {opt.commonMisconception}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-medium mb-1">Numerical Answer</label>
                    <input
                      type="number"
                      step="any"
                      required
                      disabled={submitted}
                      value={numericInput}
                      onChange={(e) => setNumericInput(e.target.value)}
                      placeholder="Enter computed value…"
                      className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num outline-none"
                    />
                  </div>
                  <div className="w-full sm:w-36">
                    <label className="block text-xs font-medium mb-1">Unit</label>
                    <input
                      type="text"
                      disabled={submitted}
                      value={unitInput}
                      onChange={(e) => setUnitInput(e.target.value)}
                      placeholder={activeProblem.unit || "unit"}
                      className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {!submitted ? (
                  <button
                    type="submit"
                    disabled={
                      activeProblem.options && activeProblem.options.length > 0
                        ? !selectedOption
                        : !numericInput.trim()
                    }
                    className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:opacity-90 disabled:opacity-40 cursor-pointer"
                  >
                    Check Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => loadProblem(activeProblem)}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Retry Problem
                  </button>
                )}

                {hintIdx < activeProblem.hints.length && !revealed && (
                  <button
                    type="button"
                    onClick={() => setHintIdx((h) => h + 1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-amber-600" /> Hint ({hintIdx}/{activeProblem.hints.length})
                  </button>
                )}

                {!revealed && (
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                  >
                    <Eye className="h-3.5 w-3.5" /> Reveal Solution
                  </button>
                )}
              </div>
            </form>

            {/* Hints */}
            {hintIdx > 0 && (
              <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-1 text-xs">
                <div className="font-semibold text-amber-800 dark:text-amber-300">Hints</div>
                {activeProblem.hints.slice(0, hintIdx).map((h, i) => (
                  <div key={i}>• {h}</div>
                ))}
              </div>
            )}

            {/* Result Banner */}
            {submitted && (
              <div
                className={`rounded-lg border p-4 flex items-center gap-3 text-sm font-medium ${
                  isCorrect
                    ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200"
                    : "border-red-400 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200"
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0" />
                )}
                <div>
                  {isCorrect
                    ? "Correct! +20 XP logged to your progress."
                    : `Incorrect — saved automatically to your Mistake Notebook. Expected: ${activeProblem.correctNumeric ?? activeProblem.correctAnswer} ${activeProblem.unit || ""}`}
                </div>
              </div>
            )}

            {/* Step-by-Step Solution */}
            {revealed && (
              <div className="space-y-4 pt-4 border-t">
                <h3 className="text-sm font-bold">Verified Step-by-Step Solution</h3>
                <div className="space-y-3">
                  {activeProblem.solutionSteps.map((s) => (
                    <div key={s.step} className="space-y-1">
                      <div className="text-xs font-semibold">
                        Step {s.step}: {s.description}
                      </div>
                      {s.equation && <MathBlock latex={s.equation} display />}
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border p-3.5 bg-[var(--bg-canvas)] text-xs space-y-1">
                  <div>
                    <span className="font-semibold">Engineering Principle:</span>{" "}
                    {activeProblem.engineeringPrinciple}
                  </div>
                  <div className="text-[var(--ink-muted)]">Source: {activeProblem.sourceRef}</div>
                </div>

                {/* Solution Method Comparison */}
                {activeProblem.solutionComparisons && activeProblem.solutionComparisons.length > 0 && (
                  <div className="space-y-3 pt-3 border-t">
                    <h4 className="text-sm font-bold flex items-center gap-1.5">
                      <GitCompare className="h-4 w-4 text-[var(--accent)]" /> Alternative Solution Method Comparison
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeProblem.solutionComparisons.map((m) => (
                        <div key={m.methodName} className="rounded-lg border p-4 bg-[var(--bg-canvas)] space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm">{m.methodName}</span>
                            <span className="font-mono-num text-[var(--ink-muted)]">~{m.estimatedMinutes} min</span>
                          </div>
                          <ol className="list-decimal pl-4 space-y-1 text-[var(--ink-secondary)]">
                            {m.steps.map((st, idx) => (
                              <li key={idx}>{st}</li>
                            ))}
                          </ol>
                          <div className="text-emerald-700 dark:text-emerald-300 font-medium">
                            Advantage: {m.advantages}
                          </div>
                          <div className="text-[var(--ink-muted)]">Limitation: {m.limitations}</div>
                          <div className="font-mono-num font-semibold pt-1 border-t">
                            Result: {m.finalAnswer}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--ink-muted)]">Loading practice workbench…</div>}>
      <PracticeContent />
    </Suspense>
  );
}
