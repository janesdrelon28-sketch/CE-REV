"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Flame,
  Trophy,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Brain,
} from "lucide-react";
import { CELE_FORMULAS } from "@/data/formulas";
import { CELE_PROBLEMS } from "@/data/problems";
import { useCele } from "@/lib/storage";
import { MathBlock } from "@/components/MathBlock";

type GameId =
  | "formula-rush"
  | "quiz-battle"
  | "spot-mistake"
  | "formula-matching"
  | "flashcards"
  | "jeopardy"
  | "solve-pressure"
  | "daily-challenge"
  | "formula-memory"
  | "weakness-hunter";

const GAMES: { id: GameId; name: string; desc: string }[] = [
  { id: "formula-rush", name: "1. Formula Rush", desc: "Identify the right engineering formula before time runs out." },
  { id: "quiz-battle", name: "2. Engineering Quiz Battle", desc: "Fast-paced MCQ streak challenge with score multipliers." },
  { id: "spot-mistake", name: "3. Spot the Mistake", desc: "Diagnose the exact engineering error in a flawed solution." },
  { id: "formula-matching", name: "4. Formula Matching", desc: "Match Civil Engineering equations with their applications." },
  { id: "flashcards", name: "5. Flashcard Challenge (SM-2)", desc: "Spaced repetition review: Again, Hard, Good, Easy." },
  { id: "jeopardy", name: "6. Engineering Jeopardy", desc: "Pick subject clues across MSTC, HGE, and PSAD." },
  { id: "solve-pressure", name: "7. Solve Under Pressure", desc: "Timed numerical computation sprint." },
  { id: "daily-challenge", name: "8. Daily Engineering Challenge", desc: "One verified board-level problem every day." },
  { id: "formula-memory", name: "9. Formula Memory Test", desc: "Complete the missing term in key CELE equations." },
  { id: "weakness-hunter", name: "10. Weakness Hunter", desc: "Targeted drill built from your mistakes and lowest topics." },
];

const SPOT_MISTAKE_ITEMS = [
  {
    id: "sm-1",
    title: "Simply Supported Beam Deflection",
    flawedWork:
      "Given L = 6 m, w = 12 kN/m, E = 200 GPa, I = 100×10⁶ mm⁴.\nStep 1: EI = 200×10⁹ × 100×10⁶ = 2×10¹⁹.\nStep 2: δ = 5(12)(6⁴) / (384 × 2×10¹⁹) = 1.01×10⁻¹⁷ m.",
    options: [
      "Wrong formula used",
      "Unit inconsistency (mixed Pa with mm⁴ without converting mm⁴ to m⁴)",
      "Incorrect boundary condition assumption",
      "Arithmetic sign error",
    ],
    correctIdx: 1,
    explanation:
      "1 m⁴ = 10¹² mm⁴, so I = 100×10⁶ mm⁴ = 1.0×10⁻⁴ m⁴. Multiplying Pa by mm⁴ caused a 10¹² scaling error. Correct δ = 10.13 mm.",
  },
  {
    id: "sm-2",
    title: "Simple Horizontal Curve Stationing",
    flawedWork:
      "Given Sta. PI = 10+450.00, T = 97.48 m, L = 188.50 m.\nStep 1: Sta. PC = 10+450 - 97.48 = 10+352.52.\nStep 2: Sta. PT = Sta. PI + T = 10+450 + 97.48 = 10+547.48.",
    options: [
      "Unit inconsistency",
      "Wrong formula — stationing runs along arc L (Sta. PT = Sta. PC + L), not Sta. PI + T",
      "Arithmetic rounding error",
      "Incorrect degree of curve basis",
    ],
    correctIdx: 1,
    explanation:
      "Highway stationing ALWAYS follows the curved centerline: Sta. PT = Sta. PC + L = 10+352.52 + 188.50 = 10+541.02.",
  },
  {
    id: "sm-3",
    title: "Open Channel Wetted Perimeter",
    flawedWork:
      "Rectangular canal b = 3 m, water depth d = 1.5 m.\nStep 1: Area A = 3 × 1.5 = 4.5 m².\nStep 2: Wetted perimeter P = 2b + 2d = 2(3) + 2(1.5) = 9.0 m.\nStep 3: R = 4.5 / 9.0 = 0.50 m.",
    options: [
      "Incorrect assumption — included the free water surface in wetted perimeter P",
      "Wrong Manning roughness n",
      "Used diameter instead of radius",
      "Calculation error in area A",
    ],
    correctIdx: 0,
    explanation:
      "Open channels have a free surface exposed to air! Wetted perimeter P = b + 2d = 3 + 3 = 6.0 m, giving R = 0.75 m.",
  },
];

const MEMORY_ITEMS = [
  { prompt: "Simply supported beam UDL max deflection: δ = (___ · w L⁴) / (384 E I)", answer: "5", hint: "Integer numerator coefficient" },
  { prompt: "Soil phase fundamental identity: S · e = w · ___", answer: "Gs", hint: "Specific gravity of soil solids" },
  { prompt: "AASHTO Metric SSD: SSD = 0.278 V t + V² / (___ (f ± G))", answer: "254", hint: "Metric gravity conversion constant (2 × 9.81 × 3.6²)" },
  { prompt: "Euler critical buckling load: Pcr = (π² E I) / (___)²", answer: "KL", hint: "Effective length of column" },
  { prompt: "NSCP 2015 Whitney stress block depth: a = (As fy) / (___ f'c b)", answer: "0.85", hint: "Equivalent rectangular stress intensity factor" },
];

function GamesContent() {
  const searchParams = useSearchParams();
  const initGame = (searchParams.get("game") as GameId) || "formula-rush";
  const { state, recordGameResult, rateFlashcard } = useCele();

  const [activeGame, setActiveGame] = useState<GameId>(initGame);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(45);
  const [running, setRunning] = useState(false);
  const scoreRef = useRef(0);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Formula Matching state
  const [matchFormulaIdx, setMatchFormulaIdx] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Jeopardy state
  const [answeredJeopardy, setAnsweredJeopardy] = useState<string[]>([]);
  const [activeClue, setActiveClue] = useState<{ key: string; pts: number; q: (typeof CELE_PROBLEMS)[0] } | null>(null);

  // Numerical / Memory input
  const [textAns, setTextAns] = useState("");

  const resetSession = (nextGame: GameId) => {
    setActiveGame(nextGame);
    setScore(0);
    setStreak(0);
    setRoundIdx(0);
    setFeedback(null);
    setTimeLeft(45);
    setRunning(false);
    setTextAns("");
    setMatchFormulaIdx(null);
    setMatchedIds([]);
    setActiveClue(null);
  };

  useEffect(() => {
    if (!running || (activeGame !== "formula-rush" && activeGame !== "solve-pressure")) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setRunning(false);
          const finalScore = scoreRef.current;
          recordGameResult(activeGame, finalScore, Math.max(15, Math.round(finalScore / 4)), `Played ${activeGame} (Score ${finalScore})`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, activeGame, recordGameResult]);

  // Weakness Hunter problem pool
  const weaknessPool = useMemo(() => {
    const missedIds = new Set(state.mistakes.filter((m) => !m.resolved).map((m) => m.problemId));
    const missed = CELE_PROBLEMS.filter((p) => missedIds.has(p.id));
    return missed.length > 0 ? missed : CELE_PROBLEMS;
  }, [state.mistakes]);

  // Daily Challenge problem
  const dailyProblem = useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    return CELE_PROBLEMS[day % CELE_PROBLEMS.length];
  }, []);

  const currentFormula = CELE_FORMULAS[roundIdx % CELE_FORMULAS.length];
  const formulaChoices = useMemo(() => {
    const others = CELE_FORMULAS.filter((f) => f.id !== currentFormula.id)
      .slice(0, 3);
    return [currentFormula, ...others].sort((a, b) => a.id.localeCompare(b.id));
  }, [currentFormula]);

  const mcqProblems = useMemo(
    () => CELE_PROBLEMS.filter((p) => p.options && p.options.length > 0),
    []
  );
  const numericalProblems = useMemo(
    () => CELE_PROBLEMS.filter((p) => p.correctNumeric !== undefined),
    []
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Review Games &amp; Spaced Repetition Arena</h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            All 10 educational games powered by verified CELE formulas, problems, and your personal mistake history.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono-num">
          <span className="rounded-lg border bg-[var(--bg-surface)] px-3 py-1.5 inline-flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 text-amber-600" />
            High Score: {state.gameHighScores[activeGame] || 0}
          </span>
          <span className="rounded-lg border bg-[var(--bg-surface)] px-3 py-1.5 inline-flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-600" />
            {state.xp} XP
          </span>
        </div>
      </div>

      {/* 10 Game Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => resetSession(g.id)}
            className={`text-left rounded-lg border p-3 transition-smooth ${
              activeGame === g.id
                ? "bg-[#0B192C] dark:bg-blue-600 text-white border-transparent"
                : "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <div className="text-xs font-bold">{g.name}</div>
            <div className={`text-[11px] mt-0.5 line-clamp-2 ${activeGame === g.id ? "text-blue-100" : "text-[var(--ink-muted)]"}`}>
              {g.desc}
            </div>
          </button>
        ))}
      </div>

      {/* Active Game Stage */}
      <section className="surface-panel p-6 space-y-5">
        {/* GAME 1: FORMULA RUSH */}
        {activeGame === "formula-rush" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Formula Rush</h2>
              <div className="flex items-center gap-3 font-mono-num text-sm">
                <span>Score: {score}</span>
                <span>Streak: {streak}x</span>
                <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                  <Clock className="h-4 w-4" /> {timeLeft}s
                </span>
              </div>
            </div>
            {!running && timeLeft === 45 ? (
              <button
                type="button"
                onClick={() => setRunning(true)}
                className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-5 py-2.5 text-sm font-semibold"
              >
                Start 45-Second Formula Rush
              </button>
            ) : timeLeft === 0 ? (
              <div className="space-y-3">
                <div className="text-lg font-bold text-emerald-600">Time&apos;s Up! Final Score: {score}</div>
                <button
                  type="button"
                  onClick={() => resetSession("formula-rush")}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Play Again
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg border p-4 bg-[var(--bg-canvas)]">
                  <div className="text-xs text-[var(--ink-muted)] uppercase">Identify the Formula for:</div>
                  <div className="text-base font-bold mt-1">{currentFormula.name}</div>
                  <div className="text-xs text-[var(--ink-secondary)] mt-1">{currentFormula.application}</div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {formulaChoices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        if (ch.id === currentFormula.id) {
                          const pts = 100 + streak * 25;
                          setScore((s) => s + pts);
                          setStreak((st) => st + 1);
                          setFeedback(`Correct! +${pts} pts`);
                        } else {
                          setStreak(0);
                          setFeedback(`Wrong! Correct formula was for ${currentFormula.name}.`);
                        }
                        setRoundIdx((r) => r + 1);
                      }}
                      className="rounded-lg border p-3 bg-[var(--bg-surface)] hover:border-[var(--accent)] text-left transition-smooth cursor-pointer"
                    >
                      <MathBlock latex={ch.latex} display />
                    </button>
                  ))}
                </div>
                {feedback && <div className="text-xs font-semibold text-[var(--accent)]">{feedback}</div>}
              </div>
            )}
          </div>
        )}

        {/* GAME 2: QUIZ BATTLE */}
        {activeGame === "quiz-battle" && (() => {
          const q = mcqProblems[roundIdx % mcqProblems.length];
          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Engineering Quiz Battle</h2>
                <div className="font-mono-num text-sm">
                  Score: <strong>{score}</strong> · Multiplier: <strong>{Math.min(4, 1 + streak)}x</strong>
                </div>
              </div>
              <p className="text-sm font-medium">{q.statement}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options?.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const ok = opt.id === q.correctAnswer;
                      if (ok) {
                        const mult = Math.min(4, 1 + streak);
                        const nextScore = score + 100 * mult;
                        setScore(nextScore);
                        setStreak((s) => s + 1);
                        setFeedback(`Correct! +${100 * mult} pts`);
                        recordGameResult("quiz-battle", nextScore, 15, `Quiz Battle streak ${streak + 1}`);
                      } else {
                        setStreak(0);
                        setFeedback(`Incorrect — ${opt.eliminationReason}`);
                      }
                      setRoundIdx((r) => r + 1);
                    }}
                    className="rounded-lg border p-3.5 text-left text-sm hover:bg-[var(--bg-subtle)]"
                  >
                    <strong>{opt.label}.</strong> {opt.text}
                  </button>
                ))}
              </div>
              {feedback && <div className="text-xs font-medium text-[var(--accent)]">{feedback}</div>}
            </div>
          );
        })()}

        {/* GAME 3: SPOT THE MISTAKE */}
        {activeGame === "spot-mistake" && (() => {
          const item = SPOT_MISTAKE_ITEMS[roundIdx % SPOT_MISTAKE_ITEMS.length];
          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Spot the Mistake · {item.title}</h2>
                <span className="font-mono-num text-sm">Score: {score}</span>
              </div>
              <pre className="rounded-lg border bg-[var(--bg-canvas)] p-4 text-xs font-mono-num whitespace-pre-wrap">
                {item.flawedWork}
              </pre>
              <div className="space-y-2">
                {item.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (idx === item.correctIdx) {
                        const ns = score + 150;
                        setScore(ns);
                        setFeedback(`Spot on! ${item.explanation}`);
                        recordGameResult("spot-mistake", ns, 20, `Spotted mistake in ${item.title}`);
                      } else {
                        setFeedback(`Not quite. ${item.explanation}`);
                      }
                    }}
                    className="w-full text-left rounded-lg border p-3 text-sm hover:bg-[var(--bg-subtle)]"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {feedback && (
                <div className="rounded-lg bg-[var(--accent-soft)] p-3 text-xs space-y-2">
                  <div>{feedback}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setRoundIdx((r) => r + 1);
                    }}
                    className="rounded bg-[#0B192C] dark:bg-blue-600 text-white px-3 py-1 text-xs font-semibold"
                  >
                    Next Flawed Solution →
                  </button>
                </div>
              )}
            </div>
          );
        })()}

        {/* GAME 4: FORMULA MATCHING */}
        {activeGame === "formula-matching" && (() => {
          const subset = CELE_FORMULAS.slice(0, 5);
          const shuffledApps = [...subset].sort((a, b) => a.application.localeCompare(b.application));
          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Formula Matching ({matchedIds.length}/{subset.length})</h2>
                <span className="font-mono-num text-sm">Score: {score}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase text-[var(--ink-muted)]">1. Select Equation</div>
                  {subset.map((f, idx) => {
                    const done = matchedIds.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        disabled={done}
                        onClick={() => setMatchFormulaIdx(idx)}
                        className={`w-full rounded-lg border p-3 text-left ${
                          done
                            ? "opacity-40 bg-emerald-50 dark:bg-emerald-950/30"
                            : matchFormulaIdx === idx
                            ? "ring-2 ring-[var(--accent)] bg-[var(--accent-soft)]"
                            : "bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <MathBlock latex={f.latex} />
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase text-[var(--ink-muted)]">2. Match Application</div>
                  {shuffledApps.map((f) => {
                    const done = matchedIds.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        disabled={done || matchFormulaIdx === null}
                        onClick={() => {
                          const picked = subset[matchFormulaIdx!];
                          if (picked.id === f.id) {
                            const nextMatched = [...matchedIds, f.id];
                            const ns = score + 100;
                            setMatchedIds(nextMatched);
                            setScore(ns);
                            setMatchFormulaIdx(null);
                            setFeedback(`Matched ${f.name}!`);
                            if (nextMatched.length === subset.length) {
                              recordGameResult("formula-matching", ns, 25, "Completed Formula Matching board");
                            }
                          } else {
                            setFeedback("Mismatch — try another pair.");
                          }
                        }}
                        className={`w-full rounded-lg border p-3 text-left text-xs ${
                          done ? "opacity-40 bg-emerald-50 dark:bg-emerald-950/30" : "bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)]"
                        }`}
                      >
                        <div className="font-semibold">{f.application}</div>
                        <div className="text-[var(--ink-muted)] font-mono-num mt-0.5">Units: {f.units}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              {feedback && <div className="text-xs font-semibold text-[var(--accent)]">{feedback}</div>}
            </div>
          );
        })()}

        {/* GAME 5: FLASHCARD CHALLENGE (SM-2) */}
        {activeGame === "flashcards" && (() => {
          const card = CELE_FORMULAS[cardIdx % CELE_FORMULAS.length];
          const reviewState = state.flashcardStates[card.id];
          return (
            <div className="space-y-4 max-w-2xl mx-auto">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Brain className="h-4 w-4 text-[var(--accent)]" /> Spaced Repetition Flashcard ({cardIdx + 1}/{CELE_FORMULAS.length})
                </span>
                <span className="font-mono-num">
                  {reviewState ? `Interval: ${reviewState.intervalDays}d · Ease: ${reviewState.easeFactor}` : "New card"}
                </span>
              </div>

              <div
                onClick={() => setFlipped((f) => !f)}
                className="cursor-pointer rounded-xl border p-8 min-h-[220px] flex flex-col items-center justify-center text-center drafting-grid bg-[var(--bg-canvas)] space-y-4"
              >
                {!flipped ? (
                  <>
                    <span className="text-xs font-mono-num text-[var(--accent)] font-semibold">{card.examGroup}</span>
                    <div className="text-lg font-bold">{card.name}</div>
                    <p className="text-xs text-[var(--ink-secondary)]">{card.application}</p>
                    <span className="text-[11px] text-[var(--ink-muted)]">Click card to reveal equation &amp; example</span>
                  </>
                ) : (
                  <>
                    <MathBlock latex={card.latex} display />
                    <div className="text-xs text-[var(--ink-secondary)]">{card.exampleProblem}</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">Assumptions: {card.assumptions}</div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2">
                {(["Again", "Hard", "Good", "Easy"] as const).map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => {
                      rateFlashcard(card.id, rating);
                      setFlipped(false);
                      setCardIdx((i) => (i + 1) % CELE_FORMULAS.length);
                    }}
                    className={`rounded-lg border py-2.5 text-xs font-semibold transition-smooth ${
                      rating === "Again"
                        ? "border-red-300 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
                        : rating === "Hard"
                        ? "border-amber-300 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                        : rating === "Good"
                        ? "border-blue-300 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/30"
                        : "border-emerald-300 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                    }`}
                  >
                    {rating}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* GAME 6: ENGINEERING JEOPARDY */}
        {activeGame === "jeopardy" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Engineering Jeopardy</h2>
              <span className="font-mono-num text-sm font-bold">Score: ${score}</span>
            </div>
            {!activeClue ? (
              <div className="grid grid-cols-3 gap-3">
                {(["MSTC", "HGE", "PSAD"] as const).map((grp) => {
                  const items = CELE_PROBLEMS.filter((p) => p.examGroup === grp && p.options).slice(0, 3);
                  return (
                    <div key={grp} className="space-y-2">
                      <div className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white py-2 text-center text-xs font-bold">
                        {grp}
                      </div>
                      {items.map((q, idx) => {
                        const pts = (idx + 1) * 100;
                        const key = `${grp}-${pts}`;
                        const used = answeredJeopardy.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            disabled={used}
                            onClick={() => setActiveClue({ key, pts, q })}
                            className={`w-full rounded-lg border py-5 font-mono-num text-lg font-bold ${
                              used
                                ? "opacity-30 bg-[var(--bg-subtle)]"
                                : "bg-[var(--bg-canvas)] hover:bg-[var(--accent-soft)] text-[var(--accent)]"
                            }`}
                          >
                            ${pts}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4 rounded-lg border p-5 bg-[var(--bg-canvas)]">
                <div className="text-xs font-mono-num font-bold text-[var(--accent)]">
                  {activeClue.q.examGroup} for ${activeClue.pts}
                </div>
                <p className="text-sm font-medium">{activeClue.q.statement}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeClue.q.options?.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        const ok = opt.id === activeClue.q.correctAnswer;
                        const ns = ok ? score + activeClue.pts : Math.max(0, score - activeClue.pts / 2);
                        setScore(ns);
                        setAnsweredJeopardy((a) => [...a, activeClue.key]);
                        setFeedback(ok ? `Correct! +$${activeClue.pts}` : `Wrong! ${opt.eliminationReason}`);
                        if (ok) recordGameResult("jeopardy", ns, 20, `Jeopardy ${activeClue.key}`);
                        setActiveClue(null);
                      }}
                      className="rounded-lg border p-3 text-left text-xs bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
                    >
                      <strong>{opt.label}.</strong> {opt.text}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {feedback && <div className="text-xs font-semibold text-[var(--accent)]">{feedback}</div>}
          </div>
        )}

        {/* GAME 7: SOLVE UNDER PRESSURE */}
        {activeGame === "solve-pressure" && (() => {
          const q = numericalProblems[roundIdx % numericalProblems.length];
          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Solve Under Pressure</h2>
                <div className="flex items-center gap-3 font-mono-num text-sm">
                  <span>Score: {score}</span>
                  <span className="text-amber-600 font-bold">{timeLeft}s</span>
                </div>
              </div>
              {!running && timeLeft === 45 ? (
                <button
                  type="button"
                  onClick={() => setRunning(true)}
                  className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  Start 45-Second Computation Sprint
                </button>
              ) : timeLeft === 0 ? (
                <div className="space-y-3">
                  <div className="text-lg font-bold text-emerald-600">Time&apos;s Up! Final Score: {score}</div>
                  <button
                    type="button"
                    onClick={() => resetSession("solve-pressure")}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Play Again
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = parseFloat(textAns);
                    const expected = q.correctNumeric!;
                    const ok = Number.isFinite(v) && Math.abs(v - expected) <= Math.max(Math.abs(expected) * 0.02, 0.05);
                    if (ok) {
                      setScore((s) => s + 200);
                      setFeedback("Correct! +200 pts");
                    } else {
                      setFeedback(`Missed — expected ${expected} ${q.unit || ""}`);
                    }
                    setTextAns("");
                    setRoundIdx((r) => r + 1);
                  }}
                  className="space-y-3"
                >
                  <p className="text-sm font-medium">{q.statement}</p>
                  <div className="flex gap-2 max-w-sm">
                    <input
                      type="number"
                      step="any"
                      required
                      value={textAns}
                      onChange={(e) => setTextAns(e.target.value)}
                      placeholder={`Answer (${q.unit || "value"})`}
                      className="flex-1 rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num"
                    />
                    <button type="submit" className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold">
                      Submit
                    </button>
                  </div>
                  {feedback && <div className="text-xs font-semibold text-[var(--accent)]">{feedback}</div>}
                </form>
              )}
            </div>
          );
        })()}

        {/* GAME 8: DAILY ENGINEERING CHALLENGE */}
        {activeGame === "daily-challenge" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600" /> Daily Engineering Challenge
              </h2>
              <span className="text-xs font-mono-num text-[var(--ink-muted)]">
                Completed days: {state.dailyChallengeCompletedDates.length}
              </span>
            </div>
            <p className="text-sm font-medium">{dailyProblem.statement}</p>
            {dailyProblem.options ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {dailyProblem.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const ok = opt.id === dailyProblem.correctAnswer;
                      setFeedback(ok ? "Daily Challenge Complete! +50 XP" : `Try again — ${opt.eliminationReason}`);
                      if (ok) recordGameResult("daily-challenge", 100, 50, "Completed Daily Engineering Challenge");
                    }}
                    className="rounded-lg border p-3 text-left text-xs hover:bg-[var(--bg-subtle)]"
                  >
                    <strong>{opt.label}.</strong> {opt.text}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const v = parseFloat(textAns);
                  const ok =
                    Number.isFinite(v) &&
                    Math.abs(v - (dailyProblem.correctNumeric || 0)) <=
                      Math.max(Math.abs(dailyProblem.correctNumeric || 0) * 0.02, 0.05);
                  setFeedback(ok ? "Daily Challenge Complete! +50 XP" : `Expected ${dailyProblem.correctNumeric} ${dailyProblem.unit}`);
                  if (ok) recordGameResult("daily-challenge", 100, 50, "Completed Daily Engineering Challenge");
                }}
                className="flex gap-2 max-w-sm"
              >
                <input
                  type="number"
                  step="any"
                  value={textAns}
                  onChange={(e) => setTextAns(e.target.value)}
                  placeholder={`Answer (${dailyProblem.unit})`}
                  className="flex-1 rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num"
                />
                <button type="submit" className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold">
                  Check
                </button>
              </form>
            )}
            {feedback && <div className="text-xs font-semibold text-emerald-600">{feedback}</div>}
          </div>
        )}

        {/* GAME 9: FORMULA MEMORY TEST */}
        {activeGame === "formula-memory" && (() => {
          const item = MEMORY_ITEMS[roundIdx % MEMORY_ITEMS.length];
          return (
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Formula Memory Test</h2>
                <span className="font-mono-num text-sm">Score: {score}</span>
              </div>
              <div className="rounded-lg border p-4 bg-[var(--bg-canvas)] font-mono-num text-sm">
                {item.prompt}
              </div>
              <div className="text-xs text-[var(--ink-muted)]">Hint: {item.hint}</div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const ok = textAns.trim().toLowerCase() === item.answer.toLowerCase();
                  if (ok) {
                    const ns = score + 100;
                    setScore(ns);
                    setFeedback("Exact recall! +100 pts");
                    recordGameResult("formula-memory", ns, 15, "Formula Memory recall");
                  } else {
                    setFeedback(`Expected: ${item.answer}`);
                  }
                  setTextAns("");
                  setRoundIdx((r) => r + 1);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  value={textAns}
                  onChange={(e) => setTextAns(e.target.value)}
                  placeholder="Type missing symbol/number…"
                  className="flex-1 rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num"
                />
                <button type="submit" className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold">
                  Verify
                </button>
              </form>
              {feedback && <div className="text-xs font-semibold text-[var(--accent)]">{feedback}</div>}
            </div>
          );
        })()}

        {/* GAME 10: WEAKNESS HUNTER */}
        {activeGame === "weakness-hunter" && (() => {
          const q = weaknessPool[roundIdx % weaknessPool.length];
          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Weakness Hunter</h2>
                <span className="text-xs text-[var(--ink-muted)]">
                  Targeting {state.mistakes.filter((m) => !m.resolved).length > 0 ? "your unresolved mistakes" : "all core CELE topics"}
                </span>
              </div>
              <p className="text-sm font-medium">{q.statement}</p>
              {q.options ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        const ok = opt.id === q.correctAnswer;
                        setFeedback(ok ? "Weakness conquered! +25 XP" : `Still tricky: ${opt.eliminationReason}`);
                        if (ok) recordGameResult("weakness-hunter", score + 100, 25, `Weakness Hunter ${q.examGroup}`);
                        setRoundIdx((r) => r + 1);
                      }}
                      className="rounded-lg border p-3 text-left text-xs hover:bg-[var(--bg-subtle)]"
                    >
                      <strong>{opt.label}.</strong> {opt.text}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-[var(--ink-secondary)]">
                  Numerical Target: <span className="font-mono-num font-bold">{q.correctNumeric} {q.unit}</span> —{" "}
                  <button
                    type="button"
                    onClick={() => setRoundIdx((r) => r + 1)}
                    className="text-[var(--accent)] underline"
                  >
                    Next targeted item →
                  </button>
                </div>
              )}
              {feedback && (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  {feedback.includes("conquered") ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-amber-600" />}
                  {feedback}
                </div>
              )}
            </div>
          );
        })()}
      </section>
    </div>
  );
}

export default function GamesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--ink-muted)]">Loading games arena…</div>}>
      <GamesContent />
    </Suspense>
  );
}
