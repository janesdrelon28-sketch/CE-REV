"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Laptop,
  LogOut,
  ArrowRight,
  Lock,
  Shield,
} from "lucide-react";
import { useCele } from "@/lib/storage";

interface ActiveLicenseInfo {
  id: string;
  codeMask: string;
  status: string;
  maxDevices: number;
  devices?: { deviceLabel: string; firstSeenAt: string; lastSeenAt: string }[];
  redeemedByEmail: string;
  redeemedByName: string;
  redeemedAt: string;
  plan: string;
}

function getDeviceFingerprint() {
  if (typeof window === "undefined") return "server";
  const key = "cele_device_fp_v2";
  let fp = localStorage.getItem(key);
  if (!fp) {
    fp = `${crypto.randomUUID()}-${navigator.platform || "web"}`;
    localStorage.setItem(key, fp);
  }
  return fp;
}

export default function ActivateLicensePage() {
  const router = useRouter();
  const { updateProfile } = useCele();

  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeLicense, setActiveLicense] = useState<ActiveLicenseInfo | null>(null);

  const fetchStatus = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/license/status");
      const data = await res.json();
      setActiveLicense(data.active ? data.license : null);
    } catch {
      setActiveLicense(null);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/license/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          email,
          name,
          deviceFingerprint: getDeviceFingerprint(),
          deviceLabel: `${navigator.platform || "Desktop"} Browser`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to activate access code.");
      } else {
        setActiveLicense(data.license);
        if (data.license?.redeemedByName) {
          updateProfile({ name: data.license.redeemedByName });
        }
        setCode("");
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Network error while verifying your access code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/license/status", { method: "DELETE" });
    setActiveLicense(null);
    router.refresh();
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex h-12 w-12 rounded-xl bg-[#0F172A] dark:bg-blue-600 text-white items-center justify-center text-base font-bold tracking-tight mx-auto">
          CE
        </div>
        <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
          CELE MASTERY · PRC CELE Review Platform
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Student Sign In &amp; Lifetime Access
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          All lessons, reviewers, calculators, and mock board exams are protected. Enter your one-time lifetime access code to unlock the platform.
        </p>
      </div>

      {checking ? (
        <div className="surface-panel p-8 text-center text-sm text-[var(--ink-muted)]">
          Verifying access session…
        </div>
      ) : activeLicense ? (
        <section className="surface-panel p-6 space-y-5 border-emerald-300 dark:border-emerald-800">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Lifetime Access Active
                </div>
                <h2 className="text-lg font-bold mt-0.5">{activeLicense.redeemedByName}</h2>
                <div className="text-xs text-[var(--ink-muted)] font-mono-num">
                  {activeLicense.redeemedByEmail} · {activeLicense.codeMask}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>

          {activeLicense.devices && activeLicense.devices.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t text-xs">
              <div className="font-semibold text-[var(--ink-muted)] uppercase tracking-wider text-[10px]">
                Registered Devices ({activeLicense.devices.length}/{activeLicense.maxDevices})
              </div>
              {activeLicense.devices.map((d, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border px-3 py-2 bg-[var(--bg-canvas)]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Laptop className="h-3.5 w-3.5 text-[var(--accent)]" /> {d.deviceLabel}
                  </span>
                  <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                    Active
                  </span>
                </div>
              ))}
            </div>
          )}

          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-semibold transition-smooth"
          >
            Enter CELE MASTERY <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <section className="surface-panel p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)] bg-[var(--bg-canvas)] border rounded-lg px-3 py-2">
            <Lock className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
            <span>Access restricted — valid lifetime code required to open materials.</span>
          </div>

          <form onSubmit={handleActivate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Lifetime Access Code
              </label>
              <div className="relative">
                <KeyRound className="h-4 w-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="CELE-XXXX-XXXX-XXXX"
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] pl-9 pr-3.5 py-2.5 text-sm font-mono-num tracking-wider uppercase outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@email.com"
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-semibold transition-smooth disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading ? "Verifying Access Code…" : "Unlock Lifetime Access"}
            </button>
          </form>

          <div className="pt-3 border-t flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>One-time payment · Never expires</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)]"
            >
              <Shield className="h-3.5 w-3.5" /> Admin Login
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
