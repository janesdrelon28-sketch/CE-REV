"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download, Upload, Trash2, Sun, Moon, ShieldCheck, CheckCircle2, KeyRound } from "lucide-react";
import { useCele } from "@/lib/storage";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function SettingsPage() {
  const { state, setTheme, updateProfile, exportBackupJson, importBackupJson, resetAllData } = useCele();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cele-mastery-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Backup exported (API keys & secrets are never included).");
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    setStatusMsg(res.ok ? "Backup restored successfully!" : `Restore failed: ${res.error}`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Settings, Backup &amp; Integration Status</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          Configure study profile, numerical tolerances, theme, offline PWA backup/restore, and cloud integrations.
        </p>
      </div>

      {/* Profile & Preferences */}
      <section className="surface-panel p-6 space-y-4">
        <h2 className="text-sm font-bold">Profile &amp; Grading Preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Display Name</label>
            <input
              type="text"
              value={state.profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Target CELE Exam Date</label>
            <input
              type="date"
              value={state.profile.targetExamDate}
              onChange={(e) => updateProfile({ targetExamDate: e.target.value })}
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 font-mono-num"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Numerical Tolerance (±%)</label>
            <input
              type="number"
              min={0.1}
              max={10}
              step={0.1}
              value={state.profile.numericalTolerancePct}
              onChange={(e) => updateProfile({ numericalTolerancePct: Number(e.target.value) })}
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 font-mono-num"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Appearance</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 ${
                  state.profile.theme === "light" ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]" : ""
                }`}
              >
                <Sun className="h-3.5 w-3.5" /> Light
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 ${
                  state.profile.theme === "dark" ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]" : ""
                }`}
              >
                <Moon className="h-3.5 w-3.5" /> Dark
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="surface-panel p-6 space-y-4">
        <h2 className="text-sm font-bold flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-emerald-600" /> Backup &amp; Restore Personal Study Data
        </h2>
        <p className="text-xs text-[var(--ink-secondary)]">
          Export your complete study progress, notes, bookmarks, exam history, mistakes, and flashcards as JSON. Private API keys and auth secrets are never included.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" /> Download JSON Backup
          </button>
          <label className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer hover:bg-[var(--bg-subtle)]">
            <Upload className="h-3.5 w-3.5" /> Restore from Backup
            <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Reset all local CELE MASTERY study progress? Export a backup first.")) {
                resetAllData();
                setStatusMsg("Local study data reset.");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 text-red-700 dark:text-red-300 px-3.5 py-2 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Data
          </button>
        </div>
        {statusMsg && (
          <div className="rounded-lg border bg-[var(--bg-canvas)] p-3 text-xs flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {statusMsg}
          </div>
        )}
      </section>

      {/* Cloud & Deployment Integration Status */}
      <section className="surface-panel p-6 space-y-3 text-xs">
        <h2 className="text-sm font-bold">Platform Integrations &amp; Offline PWA</h2>
        <div className="divide-y">
          <div className="py-2.5 flex items-center justify-between">
            <span>Offline Study Mode (PWA Service Worker + Local Storage)</span>
            <span className="font-mono-num text-emerald-600 font-semibold">Active</span>
          </div>
          <div className="py-2.5 flex items-center justify-between">
            <span>Supabase Cloud Postgres &amp; Auth</span>
            <span className="font-mono-num font-semibold text-[var(--ink-muted)]">
              {isSupabaseConfigured ? "Connected" : "Optional (Set NEXT_PUBLIC_SUPABASE_URL)"}
            </span>
          </div>
          <div className="py-2.5 flex items-center justify-between">
            <span>Lifetime License &amp; Device Binding</span>
            <Link href="/activate" className="inline-flex items-center gap-1 font-mono-num text-[var(--accent)] font-semibold hover:underline">
              <KeyRound className="h-3.5 w-3.5" /> Manage Lifetime Access →
            </Link>
          </div>
          <div className="py-2.5 flex items-center justify-between">
            <span>Operating Model (No Paid AI APIs)</span>
            <span className="font-mono-num text-emerald-600 font-semibold">100% Deterministic · Zero Recurring Cost</span>
          </div>
        </div>
      </section>
    </div>
  );
}
