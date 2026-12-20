"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  DriveFileRecord,
  ExamAttempt,
  ExamGroup,
  FlashcardReviewState,
  LessonUserMeta,
  PersonalNote,
  PlannedSession,
  StudySessionLog,
  UserState,
} from "@/types/cele";
import { ALL_TOPICS } from "@/data/curriculum";

const STORAGE_KEY = "cele_mastery_state_v1";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export const INITIAL_USER_STATE: UserState = {
  profile: {
    name: "CELE Student",
    targetExamDate: "2027-04-20",
    dailyStudyGoalMinutes: 180,
    numericalTolerancePct: 1.5,
    theme: "light",
  },
  xp: 0,
  streakDays: 0,
  lastActiveDate: null,
  achievements: [],
  gameHighScores: {},
  dailyChallengeCompletedDates: [],
  lessonMeta: {},
  favoriteFormulaIds: [],
  recentFormulaIds: [],
  solvedProblemIds: [],
  problemAttempts: [],
  examAttempts: [],
  mistakes: [],
  flashcardStates: {},
  personalNotes: [],
  studySessions: [],
  plannerSessions: [],
  calculatorHistory: [],
  uploadedMaterials: [],
};

function computeNextStreak(lastActive: string | null, currentStreak: number): number {
  const today = todayISO();
  if (!lastActive) return 1;
  if (lastActive === today) return Math.max(1, currentStreak);
  const diffDays = Math.round(
    (new Date(today).getTime() - new Date(lastActive).getTime()) / 86400000
  );
  if (diffDays === 1) return currentStreak + 1;
  return 1;
}

interface CeleContextValue {
  state: UserState;
  hydrated: boolean;
  setTheme: (theme: "light" | "dark") => void;
  updateProfile: (patch: Partial<UserState["profile"]>) => void;
  updateLessonMeta: (lessonId: string, patch: Partial<LessonUserMeta>) => void;
  toggleFavoriteFormula: (formulaId: string) => void;
  recordFormulaView: (formulaId: string) => void;
  recordProblemAttempt: (params: {
    problemId: string;
    subjectId: string;
    topicId: string;
    examGroup: ExamGroup;
    correct: boolean;
    userAnswer: string;
    correctAnswer: string;
    timeSeconds: number;
  }) => void;
  resolveMistake: (mistakeId: string) => void;
  recordExamAttempt: (attempt: Omit<ExamAttempt, "id" | "createdAt">) => void;
  recordGameResult: (gameId: string, score: number, xpEarned: number, label: string) => void;
  rateFlashcard: (cardId: string, rating: "Again" | "Hard" | "Good" | "Easy") => void;
  savePersonalNote: (note: Omit<PersonalNote, "id" | "createdAt" | "updatedAt"> & { id?: string }) => void;
  deletePersonalNote: (id: string) => void;
  logStudySession: (session: Omit<StudySessionLog, "id" | "date">) => void;
  setPlannerSessions: (sessions: PlannedSession[]) => void;
  togglePlannedSession: (id: string) => void;
  addCalculatorHistory: (calculatorId: string, calculatorName: string, summary: string) => void;
  addUploadedMaterial: (file: DriveFileRecord) => void;
  updateUploadedMaterial: (id: string, patch: Partial<DriveFileRecord>) => void;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => { ok: boolean; error?: string };
  resetAllData: () => void;
}

const CeleContext = createContext<CeleContextValue | null>(null);

export function CeleProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>(INITIAL_USER_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserState>;
        const rawName = parsed.profile?.name;
        const cleanName = !rawName || rawName === "Niel John" ? "CELE Student" : rawName;
        setState({
          ...INITIAL_USER_STATE,
          ...parsed,
          profile: { ...INITIAL_USER_STATE.profile, ...(parsed.profile || {}), name: cleanName },
        });
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota warning handled gracefully
    }
    document.documentElement.classList.toggle("dark", state.profile.theme === "dark");
  }, [state, hydrated]);

  const touchActivity = useCallback((prev: UserState, xpDelta: number): Partial<UserState> => {
    const today = todayISO();
    const newXp = prev.xp + xpDelta;
    const newStreak = computeNextStreak(prev.lastActiveDate, prev.streakDays);
    const achievements = new Set(prev.achievements);
    if (newXp >= 100) achievements.add("First 100 XP");
    if (newXp >= 500) achievements.add("Dedicated Reviewee (500 XP)");
    if (newStreak >= 3) achievements.add("3-Day Study Streak");
    if (newStreak >= 7) achievements.add("7-Day Board Exam Streak");
    return {
      xp: newXp,
      streakDays: newStreak,
      lastActiveDate: today,
      achievements: Array.from(achievements),
    };
  }, []);

  const setTheme = useCallback((theme: "light" | "dark") => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, theme } }));
  }, []);

  const updateProfile = useCallback((patch: Partial<UserState["profile"]>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const updateLessonMeta = useCallback((lessonId: string, patch: Partial<LessonUserMeta>) => {
    setState((prev) => {
      const existing: LessonUserMeta = prev.lessonMeta[lessonId] || {
        completed: false,
        bookmarked: false,
        flaggedDifficult: false,
        highlights: [],
        personalNote: "",
      };
      const wasCompleted = existing.completed;
      const updated = { ...existing, ...patch };
      const xpGain = !wasCompleted && updated.completed ? 30 : 0;
      const sessions =
        xpGain > 0
          ? [
              ...prev.studySessions,
              {
                id: crypto.randomUUID(),
                date: todayISO(),
                activityType: "Lesson" as const,
                durationMinutes: 15,
                xpEarned: xpGain,
                label: `Completed lesson ${lessonId}`,
              },
            ]
          : prev.studySessions;
      return {
        ...prev,
        ...touchActivity(prev, xpGain),
        lessonMeta: { ...prev.lessonMeta, [lessonId]: updated },
        studySessions: sessions,
      };
    });
  }, [touchActivity]);

  const toggleFavoriteFormula = useCallback((formulaId: string) => {
    setState((prev) => {
      const exists = prev.favoriteFormulaIds.includes(formulaId);
      return {
        ...prev,
        favoriteFormulaIds: exists
          ? prev.favoriteFormulaIds.filter((id) => id !== formulaId)
          : [...prev.favoriteFormulaIds, formulaId],
      };
    });
  }, []);

  const recordFormulaView = useCallback((formulaId: string) => {
    setState((prev) => ({
      ...prev,
      recentFormulaIds: [formulaId, ...prev.recentFormulaIds.filter((id) => id !== formulaId)].slice(0, 12),
    }));
  }, []);

  const recordProblemAttempt: CeleContextValue["recordProblemAttempt"] = useCallback(
    ({ problemId, subjectId, topicId, examGroup, correct, userAnswer, correctAnswer, timeSeconds }) => {
      setState((prev) => {
        const solved = correct
          ? Array.from(new Set([...prev.solvedProblemIds, problemId]))
          : prev.solvedProblemIds;
        const mistakes = [...prev.mistakes];
        const existingIdx = mistakes.findIndex((m) => m.problemId === problemId);
        if (!correct) {
          if (existingIdx >= 0) {
            mistakes[existingIdx] = {
              ...mistakes[existingIdx],
              userAnswer,
              mistakeCount: mistakes[existingIdx].mistakeCount + 1,
              resolved: false,
              lastMissedAt: new Date().toISOString(),
            };
          } else {
            mistakes.unshift({
              id: crypto.randomUUID(),
              problemId,
              subjectId,
              topicId,
              examGroup,
              userAnswer,
              correctAnswer,
              mistakeCount: 1,
              resolved: false,
              lastMissedAt: new Date().toISOString(),
            });
          }
        } else if (existingIdx >= 0) {
          mistakes[existingIdx] = { ...mistakes[existingIdx], resolved: true };
        }

        const xpEarned = correct ? 20 : 5;
        return {
          ...prev,
          ...touchActivity(prev, xpEarned),
          solvedProblemIds: solved,
          mistakes,
          problemAttempts: [
            ...prev.problemAttempts,
            {
              problemId,
              topicId,
              examGroup,
              correct,
              timeSeconds,
              timestamp: new Date().toISOString(),
            },
          ],
          studySessions: [
            ...prev.studySessions,
            {
              id: crypto.randomUUID(),
              date: todayISO(),
              activityType: "Practice",
              subjectId,
              examGroup,
              durationMinutes: Math.max(1, Math.round(timeSeconds / 60)),
              questionsAnswered: 1,
              correctCount: correct ? 1 : 0,
              xpEarned,
              label: `${examGroup} practice problem (${correct ? "Correct" : "Needs review"})`,
            },
          ],
        };
      });
    },
    [touchActivity]
  );

  const resolveMistake = useCallback((mistakeId: string) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) => (m.id === mistakeId ? { ...m, resolved: true } : m)),
    }));
  }, []);

  const recordExamAttempt: CeleContextValue["recordExamAttempt"] = useCallback(
    (attempt) => {
      setState((prev) => {
        const full: ExamAttempt = {
          ...attempt,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        const xpEarned = Math.max(25, Math.round(attempt.scorePct));
        return {
          ...prev,
          ...touchActivity(prev, xpEarned),
          examAttempts: [full, ...prev.examAttempts],
          studySessions: [
            ...prev.studySessions,
            {
              id: crypto.randomUUID(),
              date: todayISO(),
              activityType: "Exam",
              examGroup: attempt.examGroup === "ALL" ? undefined : attempt.examGroup,
              durationMinutes: Math.max(1, Math.round(attempt.durationSeconds / 60)),
              questionsAnswered: attempt.totalQuestions,
              correctCount: attempt.correctCount,
              xpEarned,
              label: `${attempt.title} (${attempt.scorePct.toFixed(0)}%)`,
            },
          ],
        };
      });
    },
    [touchActivity]
  );

  const recordGameResult = useCallback(
    (gameId: string, score: number, xpEarned: number, label: string) => {
      setState((prev) => {
        const prevHigh = prev.gameHighScores[gameId] || 0;
        const dailyDates =
          gameId === "daily-challenge"
            ? Array.from(new Set([...prev.dailyChallengeCompletedDates, todayISO()]))
            : prev.dailyChallengeCompletedDates;
        return {
          ...prev,
          ...touchActivity(prev, xpEarned),
          gameHighScores: { ...prev.gameHighScores, [gameId]: Math.max(prevHigh, score) },
          dailyChallengeCompletedDates: dailyDates,
          studySessions: [
            ...prev.studySessions,
            {
              id: crypto.randomUUID(),
              date: todayISO(),
              activityType: "Game",
              durationMinutes: 5,
              xpEarned,
              label,
            },
          ],
        };
      });
    },
    [touchActivity]
  );

  const rateFlashcard = useCallback(
    (cardId: string, rating: "Again" | "Hard" | "Good" | "Easy") => {
      setState((prev) => {
        const curr: FlashcardReviewState = prev.flashcardStates[cardId] || {
          cardId,
          easeFactor: 2.5,
          intervalDays: 1,
          repetitions: 0,
          nextReviewAt: new Date().toISOString(),
        };
        let ease = curr.easeFactor;
        let reps = curr.repetitions;
        let interval = curr.intervalDays;
        if (rating === "Again") {
          reps = 0;
          interval = 1;
          ease = Math.max(1.3, ease - 0.2);
        } else if (rating === "Hard") {
          reps += 1;
          interval = Math.max(1, Math.round(interval * 1.2));
          ease = Math.max(1.3, ease - 0.15);
        } else if (rating === "Good") {
          reps += 1;
          interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(interval * ease);
        } else {
          reps += 1;
          interval = Math.round(Math.max(4, interval * ease * 1.3));
          ease += 0.15;
        }
        const nextDate = new Date(Date.now() + interval * 86400000).toISOString();
        return {
          ...prev,
          ...touchActivity(prev, 10),
          flashcardStates: {
            ...prev.flashcardStates,
            [cardId]: {
              cardId,
              easeFactor: Number(ease.toFixed(2)),
              intervalDays: interval,
              repetitions: reps,
              nextReviewAt: nextDate,
              lastRating: rating,
            },
          },
        };
      });
    },
    [touchActivity]
  );

  const savePersonalNote: CeleContextValue["savePersonalNote"] = useCallback((note) => {
    setState((prev) => {
      const now = new Date().toISOString();
      if (note.id) {
        return {
          ...prev,
          personalNotes: prev.personalNotes.map((n) =>
            n.id === note.id ? { ...n, ...note, updatedAt: now } : n
          ),
        };
      }
      const created: PersonalNote = {
        ...note,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      return { ...prev, personalNotes: [created, ...prev.personalNotes] };
    });
  }, []);

  const deletePersonalNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      personalNotes: prev.personalNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const logStudySession: CeleContextValue["logStudySession"] = useCallback(
    (session) => {
      setState((prev) => ({
        ...prev,
        ...touchActivity(prev, session.xpEarned),
        studySessions: [
          ...prev.studySessions,
          { ...session, id: crypto.randomUUID(), date: todayISO() },
        ],
      }));
    },
    [touchActivity]
  );

  const setPlannerSessions = useCallback((sessions: PlannedSession[]) => {
    setState((prev) => ({ ...prev, plannerSessions: sessions }));
  }, []);

  const togglePlannedSession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      plannerSessions: prev.plannerSessions.map((s) =>
        s.id === id ? { ...s, completed: !s.completed } : s
      ),
    }));
  }, []);

  const addCalculatorHistory = useCallback(
    (calculatorId: string, calculatorName: string, summary: string) => {
      setState((prev) => ({
        ...prev,
        calculatorHistory: [
          {
            id: crypto.randomUUID(),
            calculatorId,
            calculatorName,
            summary,
            timestamp: new Date().toISOString(),
          },
          ...prev.calculatorHistory,
        ].slice(0, 40),
      }));
    },
    []
  );

  const addUploadedMaterial = useCallback((file: DriveFileRecord) => {
    setState((prev) => ({
      ...prev,
      uploadedMaterials: [file, ...prev.uploadedMaterials],
    }));
  }, []);

  const updateUploadedMaterial = useCallback(
    (id: string, patch: Partial<DriveFileRecord>) => {
      setState((prev) => ({
        ...prev,
        uploadedMaterials: prev.uploadedMaterials.map((f) =>
          f.id === id ? { ...f, ...patch } : f
        ),
      }));
    },
    []
  );

  const exportBackupJson = useCallback(() => {
    // Explicitly exclude any secrets (none are stored client-side)
    return JSON.stringify(
      {
        app: "CELE MASTERY",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
  }, [state]);

  const importBackupJson = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const payload = parsed?.data ?? parsed;
      if (!payload || typeof payload !== "object" || !payload.profile) {
        return { ok: false, error: "Invalid CELE MASTERY backup file structure." };
      }
      setState({
        ...INITIAL_USER_STATE,
        ...payload,
        profile: { ...INITIAL_USER_STATE.profile, ...payload.profile },
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }, []);

  const resetAllData = useCallback(() => {
    setState(INITIAL_USER_STATE);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <CeleContext.Provider
      value={{
        state,
        hydrated,
        setTheme,
        updateProfile,
        updateLessonMeta,
        toggleFavoriteFormula,
        recordFormulaView,
        recordProblemAttempt,
        resolveMistake,
        recordExamAttempt,
        recordGameResult,
        rateFlashcard,
        savePersonalNote,
        deletePersonalNote,
        logStudySession,
        setPlannerSessions,
        togglePlannedSession,
        addCalculatorHistory,
        addUploadedMaterial,
        updateUploadedMaterial,
        exportBackupJson,
        importBackupJson,
        resetAllData,
      }}
    >
      {children}
    </CeleContext.Provider>
  );
}

export function useCele() {
  const ctx = useContext(CeleContext);
  if (!ctx) throw new Error("useCele must be used inside CeleProvider");
  return ctx;
}

/**
 * Computes transparent internal Board Exam Readiness Score (0-100)
 * from real stored user activity. Clearly labeled as an internal educational metric.
 */
export function computeReadinessMetrics(state: UserState) {
  const totalAttempts = state.problemAttempts.length;
  const correctAttempts = state.problemAttempts.filter((a) => a.correct).length;
  const accuracy = totalAttempts > 0 ? (correctAttempts / totalAttempts) * 100 : 0;

  const completedLessons = Object.values(state.lessonMeta).filter((m) => m.completed).length;
  const lessonCoverage = Math.min(100, (completedLessons / 5) * 100);

  const avgExamScore =
    state.examAttempts.length > 0
      ? state.examAttempts.reduce((s, e) => s + e.scorePct, 0) / state.examAttempts.length
      : 0;

  const consistencyScore = Math.min(100, state.streakDays * 14);

  const groupAccuracy = (group: ExamGroup) => {
    const grp = state.problemAttempts.filter((a) => a.examGroup === group);
    if (grp.length === 0) return 0;
    return (grp.filter((a) => a.correct).length / grp.length) * 100;
  };

  const mstcAcc = groupAccuracy("MSTC");
  const hgeAcc = groupAccuracy("HGE");
  const psadAcc = groupAccuracy("PSAD");

  const weightedSubjectScore = mstcAcc * 0.35 + hgeAcc * 0.3 + psadAcc * 0.35;
  const readinessScore = Math.round(
    weightedSubjectScore * 0.4 +
      avgExamScore * 0.3 +
      lessonCoverage * 0.15 +
      consistencyScore * 0.15
  );

  // Weakest topic from real mistakes / low accuracy
  const topicStats = ALL_TOPICS.map((t) => {
    const attempts = state.problemAttempts.filter((a) => a.topicId === t.id);
    const acc =
      attempts.length > 0
        ? (attempts.filter((a) => a.correct).length / attempts.length) * 100
        : null;
    return { topic: t, attempts: attempts.length, accuracy: acc };
  });

  const attemptedWeakest = topicStats
    .filter((t) => t.attempts > 0)
    .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100))[0];

  const avgSolveTime =
    totalAttempts > 0
      ? Math.round(
          state.problemAttempts.reduce((s, a) => s + a.timeSeconds, 0) / totalAttempts
        )
      : 0;

  const totalStudyMinutes = state.studySessions.reduce((s, x) => s + x.durationMinutes, 0);

  return {
    totalAttempts,
    correctAttempts,
    accuracy,
    completedLessons,
    avgExamScore,
    mstcAcc,
    hgeAcc,
    psadAcc,
    readinessScore,
    avgSolveTime,
    totalStudyMinutes,
    weakestTopic: attemptedWeakest?.topic ?? ALL_TOPICS[0],
    topicStats,
  };
}
