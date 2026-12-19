"use client";

import React from "react";
import {
  Flame,
  Zap,
  CheckCircle2,
  Bookmark,
  PlayCircle,
  Clock,
  Trophy,
  FileText,
  Calendar,
  ShieldCheck,
  Sun,
  Moon,
  WifiOff,
  Search,
  Sparkles,
} from "lucide-react";

/**
 * Reusable miniature-UI & SVG feature graphics accurately representing
 * all 12 core sections of CELE MASTERY.
 */

function PreviewFrame({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative h-48 w-full overflow-hidden rounded-xl border bg-[var(--bg-canvas)] drafting-grid p-3 flex flex-col justify-between select-none"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between text-[9px] font-mono-num uppercase tracking-wider text-[var(--ink-muted)]">
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
        <span>{label}</span>
      </div>
      <div className="flex-1 flex items-center justify-center pt-1.5">{children}</div>
    </div>
  );
}

/** A. Dashboard Graphic */
export function DashboardGraphic() {
  const bars = [38, 62, 48, 80, 68, 92, 74];
  return (
    <PreviewFrame label="DASHBOARD">
      <div className="w-full space-y-2">
        <div className="grid grid-cols-3 gap-1.5">
          <div className="rounded-lg border bg-[var(--bg-surface)] p-2">
            <div className="text-[8px] text-[var(--ink-muted)]">Readiness</div>
            <div className="text-xs font-bold font-mono-num text-[var(--accent)]">78/100</div>
          </div>
          <div className="rounded-lg border bg-[var(--bg-surface)] p-2">
            <div className="text-[8px] text-[var(--ink-muted)]">Streak</div>
            <div className="text-xs font-bold font-mono-num inline-flex items-center gap-0.5">
              <Flame className="h-3 w-3 text-amber-500" /> 12d
            </div>
          </div>
          <div className="rounded-lg border bg-[var(--bg-surface)] p-2">
            <div className="text-[8px] text-[var(--ink-muted)]">Earned</div>
            <div className="text-xs font-bold font-mono-num text-emerald-600 inline-flex items-center gap-0.5">
              <Zap className="h-3 w-3" /> 640 XP
            </div>
          </div>
        </div>
        <div className="rounded-lg border bg-[var(--bg-surface)] p-2.5">
          <div className="flex items-center justify-between text-[8px] text-[var(--ink-muted)] mb-1.5">
            <span>Weekly Study Minutes</span>
            <span className="font-mono-num text-emerald-600 font-semibold">MSTC · HGE · PSAD</span>
          </div>
          <div className="h-14 flex items-end gap-1.5">
            {bars.map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={`feature-bar flex-1 rounded-t ${
                  i === 5 ? "bg-[var(--accent)]" : "bg-blue-500/35 dark:bg-blue-400/35"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** B. Lessons & Notes Graphic */
export function LessonsGraphic() {
  return (
    <PreviewFrame label="LESSONS & NOTES">
      <div className="w-full rounded-lg border bg-[var(--bg-surface)] p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="rounded bg-[#0F172A] dark:bg-blue-600 text-white px-1.5 py-0.5 text-[8px] font-mono-num font-bold">
            PSAD · NSCP 2015
          </span>
          <div className="flex items-center gap-1 text-[var(--ink-muted)]">
            <Bookmark className="h-3 w-3 text-amber-500" fill="currentColor" />
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
          </div>
        </div>
        <div className="text-[10px] font-bold leading-tight">
          Beam Deflection: Area-Moment vs. Conjugate Beam
        </div>
        <div className="rounded bg-[var(--bg-subtle)] border px-2 py-1.5 text-center font-mono-num text-[10px] font-semibold text-[var(--accent)]">
          δ_max = 5wL⁴ / (384·EI)
        </div>
        <div className="flex items-center justify-between gap-2 text-[8px]">
          <span className="rounded bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 truncate">
            Highlight: Always convert mm⁴ → m⁴
          </span>
          <span className="inline-flex items-center gap-0.5 text-red-600 font-semibold shrink-0">
            <PlayCircle className="h-2.5 w-2.5" /> Video
          </span>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** C. Formula Library Graphic */
export function FormulaLibraryGraphic() {
  return (
    <PreviewFrame label="FORMULA LIBRARY">
      <div className="w-full space-y-1.5">
        <div className="flex items-center gap-1.5 rounded-md border bg-[var(--bg-surface)] px-2 py-1 text-[8px] text-[var(--ink-muted)]">
          <Search className="h-2.5 w-2.5" /> Search Manning, Rankine, Mohr…
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-lg border bg-[var(--bg-surface)] p-2 space-y-1">
            <div className="flex justify-between items-center text-[8px]">
              <span className="font-bold text-[var(--accent)]">HGE</span>
              <span className="font-mono-num text-[var(--ink-muted)]">m³/s</span>
            </div>
            <div className="font-mono-num text-[10px] font-bold">Q = (1/n)AR^(2/3)S^(1/2)</div>
            <div className="text-[8px] text-[var(--ink-muted)] truncate">Manning&apos;s Open Channel</div>
          </div>
          <div className="rounded-lg border bg-[var(--bg-surface)] p-2 space-y-1">
            <div className="flex justify-between items-center text-[8px]">
              <span className="font-bold text-emerald-600">GEOTECH</span>
              <span className="font-mono-num text-[var(--ink-muted)]">kN/m³</span>
            </div>
            <div className="font-mono-num text-[10px] font-bold">S·e = w·Gs</div>
            <div className="text-[8px] text-[var(--ink-muted)] truncate">Soil Phase Identity</div>
          </div>
        </div>
        <div className="rounded-lg border bg-[var(--bg-surface)] px-2 py-1 flex items-center justify-between text-[8px]">
          <span className="font-mono-num font-semibold">φMn = φ As fy (d − a/2)</span>
          <span className="text-[var(--accent)] font-semibold">Copy LaTeX</span>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** D. Practice Problems Graphic */
export function PracticeProblemsGraphic() {
  return (
    <PreviewFrame label="PRACTICE SOLVER">
      <div className="w-full rounded-lg border bg-[var(--bg-surface)] p-2.5 space-y-2">
        <div className="flex items-center justify-between text-[8px]">
          <span className="font-mono-num font-bold text-[var(--accent)]">PSAD · INTERMEDIATE</span>
          <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5">±1.5% Tolerance</span>
        </div>
        <div className="text-[9px] leading-snug text-[var(--ink-primary)]">
          Simply supported beam L = 8 m, w = 15 kN/m. Find M_max:
        </div>
        <div className="flex gap-1.5">
          <div className="flex-1 rounded border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 font-mono-num text-[10px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
            <span>120.00 kN·m</span>
            <CheckCircle2 className="h-3 w-3" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1 text-[8px] text-[var(--ink-muted)]">
          <span className="rounded border px-1.5 py-0.5 truncate">Method 1: Sections</span>
          <span className="rounded border px-1.5 py-0.5 truncate">Method 2: Shear Area</span>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** E. Quizzes & Mock Exams Graphic (Courier New!) */
export function MockExamsGraphic() {
  return (
    <PreviewFrame label="PRC MOCK EXAM">
      <div className="w-full rounded-lg border-2 bg-[var(--bg-surface)] p-2.5 space-y-1.5 exam-courier">
        <div className="flex items-center justify-between text-[8px] font-bold border-b pb-1">
          <span>PRC CELE · ITEM 14/100</span>
          <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-300">
            <Clock className="h-2.5 w-2.5" /> 04:52:18
          </span>
        </div>
        <div className="text-[9px] font-bold leading-tight">
          Compute Rankine active coeff. Ka for φ&apos; = 30°:
        </div>
        <div className="grid grid-cols-2 gap-1 text-[8px]">
          <div className="rounded border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-1 font-bold">
            A. 0.333 ✓
          </div>
          <div className="rounded border px-1.5 py-1 opacity-75">B. 0.500</div>
          <div className="rounded border px-1.5 py-1 opacity-75">C. 0.577</div>
          <div className="rounded border px-1.5 py-1 opacity-75">D. 3.000</div>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** F. Review Games Graphic */
export function ReviewGamesGraphic() {
  return (
    <PreviewFrame label="10 REVIEW GAMES">
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between rounded-lg border bg-[#0F172A] dark:bg-blue-600 text-white px-2.5 py-1.5 text-[9px]">
          <span className="font-bold inline-flex items-center gap-1">
            <Trophy className="h-3 w-3 text-amber-400" /> Formula Rush
          </span>
          <span className="font-mono-num">1,450 pts · 4x</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[8px]">
          <div className="rounded-lg border bg-[var(--bg-surface)] p-2">
            <div className="font-bold">Spot the Mistake</div>
            <div className="text-[var(--ink-muted)]">Find unit &amp; sign errors</div>
          </div>
          <div className="rounded-lg border bg-[var(--bg-surface)] p-2">
            <div className="font-bold">SM-2 Flashcards</div>
            <div className="text-emerald-600 font-semibold">Again · Hard · Good · Easy</div>
          </div>
        </div>
        <div className="flex gap-1 text-[8px] font-medium text-[var(--ink-muted)]">
          <span className="rounded border bg-[var(--bg-surface)] px-1.5 py-0.5">Jeopardy</span>
          <span className="rounded border bg-[var(--bg-surface)] px-1.5 py-0.5">Quiz Battle</span>
          <span className="rounded border bg-[var(--bg-surface)] px-1.5 py-0.5">Weakness Hunter</span>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** G. Engineering Calculators Graphic (Mini Beam SFD/BMD SVG) */
export function CalculatorsGraphic() {
  return (
    <PreviewFrame label="CALCULATORS">
      <div className="w-full rounded-lg border bg-[var(--bg-surface)] p-2 space-y-1.5">
        <div className="flex items-center justify-between text-[8px]">
          <span className="font-bold text-[var(--accent)]">BEAM SFD / BMD &amp; 17 SOLVERS</span>
          <span className="font-mono-num text-emerald-600 font-bold">δ = 10.13 mm</span>
        </div>
        <svg viewBox="0 0 220 74" className="w-full h-16">
          {/* Beam + UDL */}
          <line x1="16" y1="18" x2="204" y2="18" stroke="currentColor" strokeWidth="2.5" />
          {[16, 47, 78, 110, 141, 172, 204].map((x) => (
            <line key={x} x1={x} y1="6" x2={x} y2="15" stroke="#2563eb" strokeWidth="1.2" />
          ))}
          <line x1="16" y1="6" x2="204" y2="6" stroke="#2563eb" strokeWidth="1.2" />
          {/* SFD */}
          <polygon
            points="16,42 16,29 110,42 204,55 204,42"
            fill="#2563eb"
            fillOpacity="0.18"
            stroke="#2563eb"
            strokeWidth="1.2"
          />
          {/* BMD */}
          <path
            d="M 16 70 Q 110 46 204 70 Z"
            fill="#15803d"
            fillOpacity="0.18"
            stroke="#15803d"
            strokeWidth="1.4"
          />
        </svg>
        <div className="flex justify-between text-[8px] font-mono-num text-[var(--ink-muted)]">
          <span>RA = 36 kN</span>
          <span>Mmax = 54 kN·m</span>
          <span>L/360 PASS</span>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** H. Lifetime Access & Admin Security Graphic */
export function AiTutorGraphic() {
  return (
    <PreviewFrame label="LIFETIME LICENSING">
      <div className="w-full space-y-1.5">
        <div className="rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white px-2.5 py-1.5 text-[8.5px] font-mono-num flex items-center justify-between">
          <span>CELE-7K4M-••••-••••</span>
          <span className="text-emerald-300 font-bold">LIFETIME ✓</span>
        </div>
        <div className="rounded-lg border bg-[var(--bg-surface)] p-2 space-y-1">
          <div className="flex items-center justify-between text-[8px]">
            <span className="font-bold inline-flex items-center gap-1 text-[var(--accent)]">
              <ShieldCheck className="h-3 w-3" /> Backend SHA-256 Verified
            </span>
            <span className="font-mono-num text-[var(--ink-muted)]">1/2 Devices</span>
          </div>
          <div className="text-[8px] text-emerald-700 dark:text-emerald-300 font-medium">
            One-time payment · Never expires · Zero recurring fees
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** I. Study Planner Graphic */
export function StudyPlannerGraphic() {
  return (
    <PreviewFrame label="PLANNER & FOCUS">
      <div className="w-full grid grid-cols-12 gap-2">
        <div className="col-span-7 rounded-lg border bg-[var(--bg-surface)] p-2 space-y-1.5">
          <div className="text-[8px] font-bold flex items-center gap-1 text-[var(--accent)]">
            <Calendar className="h-2.5 w-2.5" /> PRC-Weighted Plan
          </div>
          {[
            { label: "PSAD: RC Flexure", done: true },
            { label: "MSTC: Curves", done: true },
            { label: "HGE: Manning", done: false },
          ].map((t) => (
            <div key={t.label} className="flex items-center gap-1 text-[8px]">
              <CheckCircle2
                className={`h-2.5 w-2.5 shrink-0 ${
                  t.done ? "text-emerald-600" : "text-[var(--ink-muted)]"
                }`}
              />
              <span className={t.done ? "line-through text-[var(--ink-muted)]" : "font-medium"}>
                {t.label}
              </span>
            </div>
          ))}
        </div>
        <div className="col-span-5 rounded-lg border bg-[var(--bg-surface)] p-2 flex flex-col items-center justify-center text-center">
          <div className="text-[7.5px] uppercase text-[var(--ink-muted)]">Pomodoro</div>
          <div className="text-sm font-bold font-mono-num text-[var(--accent)]">25:00</div>
          <div className="mt-1 rounded bg-[#0F172A] dark:bg-blue-600 text-white px-2 py-0.5 text-[7.5px] font-semibold">
            Focus
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}

/** J. My Materials Graphic */
export function MyMaterialsGraphic() {
  return (
    <PreviewFrame label="STUDY LIBRARY">
      <div className="w-full rounded-lg border bg-[var(--bg-surface)] p-2.5 space-y-2">
        <div className="flex items-center justify-between text-[8px]">
          <span className="font-bold">Embedded PDF &amp; Notebook</span>
          <span className="rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 font-mono-num">
            Indexed
          </span>
        </div>
        <div className="space-y-1">
          {[
            { name: "PSAD_Beam_Deflection.pdf", grp: "PSAD" },
            { name: "HGE_Geotech_Formulas.pdf", grp: "HGE" },
            { name: "MSTC_Route_Surveying.txt", grp: "MSTC" },
          ].map((f) => (
            <div
              key={f.name}
              className="flex items-center justify-between rounded border bg-[var(--bg-canvas)] px-2 py-1 text-[8px]"
            >
              <span className="inline-flex items-center gap-1 truncate font-medium">
                <FileText className="h-2.5 w-2.5 text-[var(--accent)] shrink-0" />
                {f.name}
              </span>
              <span className="font-mono-num text-[7.5px] text-[var(--ink-muted)]">{f.grp}</span>
            </div>
          ))}
        </div>
      </div>
    </PreviewFrame>
  );
}

/** K. My Progress Graphic */
export function MyProgressGraphic() {
  return (
    <PreviewFrame label="PROGRESS ANALYTICS">
      <div className="w-full rounded-lg border bg-[var(--bg-surface)] p-2.5 space-y-2">
        <div className="flex items-center justify-between text-[8px]">
          <span className="font-bold">PRC Subject Mastery</span>
          <span className="text-amber-600 font-semibold">Mistake Notebook</span>
        </div>
        {[
          { grp: "MSTC (35%)", pct: 84, color: "bg-blue-600" },
          { grp: "HGE (30%)", pct: 72, color: "bg-emerald-600" },
          { grp: "PSAD (35%)", pct: 66, color: "bg-amber-500" },
        ].map((row) => (
          <div key={row.grp} className="space-y-0.5">
            <div className="flex justify-between text-[8px] font-mono-num">
              <span>{row.grp}</span>
              <span className="font-bold">{row.pct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div style={{ width: `${row.pct}%` }} className={`h-full rounded-full ${row.color}`} />
            </div>
          </div>
        ))}
      </div>
    </PreviewFrame>
  );
}

/** L. Settings, Backup & Integrations Graphic */
export function SettingsGraphic() {
  return (
    <PreviewFrame label="SETTINGS & PWA">
      <div className="w-full rounded-lg border bg-[var(--bg-surface)] p-2.5 space-y-2">
        <div className="flex items-center justify-between text-[8px]">
          <span className="font-bold inline-flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-emerald-600" /> JSON Backup &amp; Restore
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5">
            <Sun className="h-2.5 w-2.5" /> / <Moon className="h-2.5 w-2.5" />
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[8px]">
          <div className="rounded border bg-[var(--bg-canvas)] p-1.5 flex items-center gap-1">
            <WifiOff className="h-3 w-3 text-[var(--accent)] shrink-0" />
            <div>
              <div className="font-semibold">Offline PWA</div>
              <div className="text-[7px] text-emerald-600">Active</div>
            </div>
          </div>
          <div className="rounded border bg-[var(--bg-canvas)] p-1.5 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500 shrink-0" />
            <div>
              <div className="font-semibold">Lifetime License</div>
              <div className="text-[7px] text-emerald-600">One-Time</div>
            </div>
          </div>
        </div>
      </div>
    </PreviewFrame>
  );
}
