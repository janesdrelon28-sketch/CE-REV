"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Play, Pause, RotateCcw, Sparkles, Timer } from "lucide-react";
import { ALL_TOPICS } from "@/data/curriculum";
import { PlannedSession } from "@/types/cele";
import { useCele } from "@/lib/storage";

export default function PlannerPage() {
  const { state, updateProfile, setPlannerSessions, togglePlannedSession, logStudySession } = useCele();

  const [targetDate, setTargetDate] = useState(state.profile.targetExamDate);
  const [dailyHours, setDailyHours] = useState(state.profile.dailyStudyGoalMinutes / 60);

  // Pomodoro Focus Mode state
  const [workMins, setWorkMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [focusLabel, setFocusLabel] = useState("PSAD Structural Analysis Focus");

  useEffect(() => {
    if (!timerActive) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setTimerActive(false);
          logStudySession({
            activityType: "Focus",
            durationMinutes: workMins,
            xpEarned: workMins * 2,
            label: `Focus Session: ${focusLabel} (${workMins}m)`,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timerActive, workMins, focusLabel, logStudySession]);

  const generateWeightedPlan = () => {
    updateProfile({
      targetExamDate: targetDate,
      dailyStudyGoalMinutes: Math.round(dailyHours * 60),
    });

    // Distribute next 14 days respecting official PRC weights (35% MSTC, 30% HGE, 35% PSAD)
    const pattern: ("PSAD" | "MSTC" | "HGE")[] = [
      "PSAD",
      "MSTC",
      "HGE",
      "PSAD",
      "MSTC",
      "HGE",
      "PSAD",
      "MSTC",
      "PSAD",
      "HGE",
      "MSTC",
      "PSAD",
      "HGE",
      "MSTC",
    ];
    const groupIdx = { MSTC: 0, HGE: 0, PSAD: 0 };
    const sessions: PlannedSession[] = pattern.map((grp, i) => {
      const topics = ALL_TOPICS.filter((t) => t.examGroup === grp);
      const topic = topics[groupIdx[grp] % topics.length];
      groupIdx[grp] += 1;
      const d = new Date(Date.now() + i * 86400000).toISOString().slice(0, 10);
      return {
        id: crypto.randomUUID(),
        date: d,
        examGroup: grp,
        topicId: topic.id,
        topicName: topic.name,
        hours: Number(dailyHours.toFixed(1)),
        completed: false,
      };
    });
    setPlannerSessions(sessions);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Study Planner &amp; Pomodoro Focus Mode</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          PRC-weighted schedule generator (35% PSAD · 35% MSTC · 30% HGE) paired with a distraction-free Focus Timer.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Schedule Generator & Upcoming Sessions */}
        <section className="lg:col-span-7 space-y-5">
          <div className="surface-panel p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4 text-[var(--accent)]" /> Target Exam &amp; Auto-Scheduler
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Target CELE Examination Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 font-mono-num"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Daily Study Hours</label>
                <input
                  type="number"
                  min={0.5}
                  max={14}
                  step={0.5}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 font-mono-num"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={generateWeightedPlan}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" /> Generate 14-Day PRC-Weighted Study Plan
            </button>
          </div>

          <div className="surface-panel p-5 space-y-3">
            <h2 className="text-sm font-bold">
              Scheduled Sessions ({state.plannerSessions.filter((s) => s.completed).length}/{state.plannerSessions.length} completed)
            </h2>
            {state.plannerSessions.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                Click &ldquo;Generate 14-Day PRC-Weighted Study Plan&rdquo; above to build your personalized timetable.
              </p>
            ) : (
              <ul className="space-y-2">
                {state.plannerSessions.map((s) => (
                  <li
                    key={s.id}
                    className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-xs ${
                      s.completed ? "opacity-60 bg-[var(--bg-canvas)]" : "bg-[var(--bg-surface)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => togglePlannedSession(s.id)}
                      className="flex items-center gap-2.5 text-left flex-1"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          s.completed ? "text-emerald-600" : "text-[var(--ink-muted)]"
                        }`}
                      />
                      <div>
                        <div className={`font-semibold ${s.completed ? "line-through" : ""}`}>
                          {s.topicName}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)] font-mono-num">
                          {s.date} · {s.examGroup} · {s.hours}h
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Right 5 cols: Pomodoro Focus Mode */}
        <aside className="lg:col-span-5 surface-panel p-6 space-y-5 h-fit">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold">Pomodoro Focus Timer</h2>
          </div>

          <div className="rounded-xl border drafting-grid bg-[var(--bg-canvas)] py-10 text-center space-y-2">
            <div className="text-5xl font-bold font-mono-num tracking-tight">
              {mm}:{ss}
            </div>
            <div className="text-xs text-[var(--ink-muted)]">{focusLabel}</div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Session Label</label>
              <input
                type="text"
                value={focusLabel}
                onChange={(e) => setFocusLabel(e.target.value)}
                className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2"
              />
            </div>
            <div className="flex gap-2">
              {[25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setTimerActive(false);
                    setWorkMins(m);
                    setSecondsLeft(m * 60);
                  }}
                  className={`flex-1 rounded-lg border py-1.5 font-mono-num font-semibold ${
                    workMins === m ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]" : ""
                  }`}
                >
                  {m} min
                </button>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTimerActive((a) => !a)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white py-2.5 text-xs font-semibold"
              >
                {timerActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {timerActive ? "Pause" : "Start Focus"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerActive(false);
                  setSecondsLeft(workMins * 60);
                }}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-2.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
