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
  KeyRound,
  Shield,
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
  Sparkles,
  LogOut,
} from "lucide-react";
import { useCele } from "@/lib/storage";
import { ALL_TOPICS } from "@/data/curriculum";
import { CELE_LESSONS } from "@/data/lessons";
import { CELE_FORMULAS } from "@/data/formulas";
import { CELE_PROBLEMS } from "@/data/problems";

const NAV_GROUPS = [
  {
    title: "Study",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/features", label: "Explore Features", icon: Sparkles },
      { href: "/subjects", label: "Subjects & Videos", icon: BookOpen },
      { href: "/lessons", label: "Lessons & Notes", icon: FileText },
      { href: "/formulas", label: "Formula Library", icon: Sigma },
    ],
  },
  {
    title: "Practice & Exams",
    items: [
      { href: "/practice", label: "Practice Problems", icon: PenTool },
      { href: "/exams", label: "Quizzes & Mock Exams", icon: ClipboardCheck },
      { href: "/games", label: "Review Games", icon: Gamepad2 },
    ],
  },
  {
    title: "Engineering Tools",
    items: [
      { href: "/calculators", label: "Calculators & Tables", icon: Calculator },
      { href: "/planner", label: "Study Planner", icon: CalendarClock },
      { href: "/materials", label: "Reviewer Library", icon: FolderOpen },
    ],
  },
  {
    title: "Account & Access",
    items: [
      { href: "/progress", label: "My Progress", icon: TrendingUp },
      { href: "/activate", label: "Lifetime License", icon: KeyRound },
      { href: "/settings", label: "Settings", icon: Settings },
      { href: "/admin", label: "Admin Console", icon: Shield },
    ],
  },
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

  // Full-screen locked gate on /activate, /login, and /admin (no student sidebar or Ctrl+K search leak)
  const isGatePage = pathname === "/activate" || pathname === "/login" || pathname === "/admin";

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
    if (isGatePage) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isGatePage]);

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

  const renderNavGroups = (onNavigate?: () => void) => (
    <div className="space-y-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
              {group.title}
            </div>
          )}
          <div className="space-y-0.5">
            {group.items.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-smooth ${
                    active
                      ? "bg-[#0F172A] dark:bg-blue-600 text-white shadow-sm"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  if (isGatePage) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col">
        <main className={`flex-1 ${pathname === "/admin" ? "p-4 sm:p-8 max-w-[1280px] w-full mx-auto" : "flex items-center justify-center p-4 sm:p-8"}`}>
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r bg-[var(--bg-surface)] transition-smooth ${
          collapsed ? "w-[72px]" : "w-[252px]"
        }`}
      >
        <div className="h-15 px-4 flex items-center justify-between border-b">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white flex items-center justify-center text-xs font-bold tracking-tight">
                CE
              </span>
              <div className="leading-tight">
                <div className="text-sm font-bold tracking-tight">CELE MASTERY</div>
                <div className="text-[10px] text-[var(--ink-muted)]">PRC Board Reviewer</div>
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {renderNavGroups()}
        </nav>

        {!collapsed && (
          <div className="p-3.5 border-t bg-[var(--bg-canvas)]/60">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink-primary)]">
                <Flame className="h-3.5 w-3.5 text-amber-600" />
                {state.streakDays}d streak
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num font-semibold text-[var(--accent)]">
                <Zap className="h-3.5 w-3.5" />
                {state.xp} XP
              </span>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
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
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {renderNavGroups(() => setMobileOpen(false))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-15 border-b bg-[var(--bg-surface)]/95 backdrop-blur px-4 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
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
              className="flex items-center gap-2.5 rounded-xl border bg-[var(--bg-canvas)] px-3.5 py-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] w-52 sm:w-80 md:w-96 transition-smooth"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate flex-1 text-left">Search lessons, formulas, topics, notes…</span>
              <kbd className="hidden sm:inline-block rounded border bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-mono-num">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {offline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2.5 py-1 text-xs font-medium">
                <WifiOff className="h-3.5 w-3.5" /> Offline
              </span>
            )}
            <button
              type="button"
              onClick={() => setTheme(state.profile.theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-[var(--ink-secondary)] transition-smooth cursor-pointer"
            >
              {state.profile.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={async () => {
                await Promise.all([
                  fetch("/api/license/status", { method: "DELETE" }),
                  fetch("/api/admin/auth", { method: "DELETE" }),
                ]);
                router.push("/activate");
                router.refresh();
              }}
              title="Sign Out"
              className="inline-flex items-center gap-1.5 rounded-xl border bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] px-2.5 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-smooth cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-9 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-[10vh] px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b">
              <Search className="h-4 w-4 text-[var(--ink-muted)]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons, formulas, problems, topics, notes…"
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
                  Try searching <span className="font-medium text-[var(--ink-primary)]">deflection</span>,{" "}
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
                        className="w-full text-left rounded-xl px-3.5 py-2.5 hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 transition-smooth"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{item.title}</div>
                          <div className="text-xs text-[var(--ink-muted)] truncate">{item.subtitle}</div>
                        </div>
                        <span className="shrink-0 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] px-2 py-0.5 text-[11px] font-semibold">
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
