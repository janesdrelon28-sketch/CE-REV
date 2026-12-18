"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  PenTool,
  ClipboardCheck,
  Gamepad2,
  Calculator,
  Sigma,
  Bot,
  FolderOpen,
  TrendingUp,
  CalendarClock,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  WifiOff,
  Flame,
  Zap,
} from "lucide-react";
import { useCele } from "@/lib/storage";
import { ALL_TOPICS } from "@/data/curriculum";
import { CELE_LESSONS } from "@/data/lessons";
import { CELE_FORMULAS } from "@/data/formulas";
import { CELE_PROBLEMS } from "@/data/problems";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/subjects", label: "Subjects & Reviewers", icon: BookOpen },
  { href: "/lessons", label: "Lessons & Notes", icon: FileText },
  { href: "/practice", label: "Practice Problems", icon: PenTool },
  { href: "/exams", label: "Quizzes & Mock Exams", icon: ClipboardCheck },
  { href: "/games", label: "Review Games", icon: Gamepad2 },
  { href: "/calculators", label: "Engineering Calculators", icon: Calculator },
  { href: "/formulas", label: "Formula Library", icon: Sigma },
  { href: "/tutor", label: "AI Engineering Tutor", icon: Bot },
  { href: "/materials", label: "My Materials", icon: FolderOpen },
  { href: "/progress", label: "My Progress", icon: TrendingUp },
  { href: "/planner", label: "Study Planner", icon: CalendarClock },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, setTheme } = useCele();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const updateOnline = () => setOffline(!navigator.onLine);
    updateOnline();
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: { category: string; title: string; subtitle: string; href: string }[] = [];

    for (const l of CELE_LESSONS) {
      if (`${l.title} ${l.overview} ${l.sourceRef}`.toLowerCase().includes(q)) {
        out.push({ category: "Lesson", title: l.title, subtitle: `${l.examGroup} · ${l.sourceRef}`, href: `/lessons?id=${l.id}` });
      }
    }
    for (const f of CELE_FORMULAS) {
      if (`${f.name} ${f.application} ${f.latex}`.toLowerCase().includes(q)) {
        out.push({ category: "Formula", title: f.name, subtitle: `${f.examGroup} · ${f.units}`, href: `/formulas?q=${encodeURIComponent(f.name)}` });
      }
    }
    for (const p of CELE_PROBLEMS) {
      if (`${p.statement} ${p.engineeringPrinciple}`.toLowerCase().includes(q)) {
        out.push({ category: "Problem", title: p.statement.slice(0, 80) + "…", subtitle: `${p.examGroup} · ${p.difficulty}`, href: `/practice?id=${p.id}` });
      }
    }
    for (const t of ALL_TOPICS) {
      if (`${t.name} ${t.subtopics.join(" ")}`.toLowerCase().includes(q)) {
        out.push({ category: "Topic", title: t.name, subtitle: `${t.examGroup} · PRC Syllabus`, href: `/subjects/${t.subjectId}` });
      }
    }
    for (const n of state.personalNotes) {
      if (`${n.title} ${n.content} ${n.tags.join(" ")}`.toLowerCase().includes(q)) {
        out.push({ category: "Note", title: n.title, subtitle: `Notebook · ${n.folder}`, href: `/materials?tab=notebook` });
      }
    }
    for (const m of state.uploadedMaterials) {
      if (`${m.originalFilename} ${m.extractedTextPreview}`.toLowerCase().includes(q)) {
        out.push({ category: "Material", title: m.originalFilename, subtitle: `${m.assignedGroup} · ${m.processingStatus}`, href: `/materials` });
      }
    }
    return out.slice(0, 20);
  }, [query, state.personalNotes, state.uploadedMaterials]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r bg-[var(--bg-surface)] transition-smooth ${
          collapsed ? "w-[70px]" : "w-[256px]"
        }`}
      >
        <div className="h-14 px-4 flex items-center justify-between border-b">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
              <span className="h-7 w-7 rounded-md bg-[#0B192C] dark:bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                CE
              </span>
              <span className="text-sm font-bold tracking-tight">CELE MASTERY</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-md hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5" aria-label="Main navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-smooth ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="p-3 border-t text-xs text-[var(--ink-muted)] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-primary)]">
                <Flame className="h-3.5 w-3.5 text-amber-600" />
                {state.streakDays}d streak
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num font-medium text-[var(--accent)]">
                <Zap className="h-3.5 w-3.5" />
                {state.xp} XP
              </span>
            </div>
            <div className="text-[11px]">PRC CELE · MSTC 35 · HGE 30 · PSAD 35</div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-surface)] border-r flex flex-col h-full">
            <div className="h-14 px-4 flex items-center justify-between border-b">
              <span className="font-bold text-sm">CELE MASTERY</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-md hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 border-b bg-[var(--bg-surface)]/95 backdrop-blur px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 rounded-md hover:bg-[var(--bg-subtle)]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-lg border bg-[var(--bg-subtle)] px-3 py-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink-primary)] w-52 sm:w-72 md:w-96 transition-smooth"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span className="truncate flex-1 text-left">Search everything (lessons, formulas, PDFs…)</span>
              <kbd className="hidden sm:inline-block rounded border bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-mono-num">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {offline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2.5 py-1 text-xs font-medium">
                <WifiOff className="h-3.5 w-3.5" />
                Offline Mode
              </span>
            )}
            <button
              type="button"
              onClick={() => setTheme(state.profile.theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] transition-smooth"
            >
              {state.profile.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Global Search Everything Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-[10vh] px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-xl border bg-[var(--bg-surface)] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b">
              <Search className="h-4 w-4 text-[var(--ink-muted)]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons, formulas, problems, topics, notes, or imported files…"
                className="flex-1 bg-transparent text-sm outline-none text-[var(--ink-primary)]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                ESC
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {!query.trim() ? (
                <div className="p-6 text-center text-sm text-[var(--ink-muted)]">
                  Type a keyword like <span className="font-medium text-[var(--ink-primary)]">deflection</span>,{" "}
                  <span className="font-medium text-[var(--ink-primary)]">Manning</span>,{" "}
                  <span className="font-medium text-[var(--ink-primary)]">Rankine</span>, or{" "}
                  <span className="font-medium text-[var(--ink-primary)]">NSCP</span>.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-6 text-center text-sm text-[var(--ink-muted)]">
                  No matches found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="space-y-1">
                  {searchResults.map((item, idx) => (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setQuery("");
                          router.push(item.href);
                        }}
                        className="w-full text-left rounded-lg px-3 py-2.5 hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 transition-smooth"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{item.title}</div>
                          <div className="text-xs text-[var(--ink-muted)] truncate">{item.subtitle}</div>
                        </div>
                        <span className="shrink-0 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] px-2 py-0.5 text-[11px] font-medium">
                          {item.category}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
