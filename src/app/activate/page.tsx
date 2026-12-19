"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Laptop,
  LogOut,
  ArrowRight,
  Lock,
} from "lucide-react";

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
        setCode("");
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
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          <KeyRound className="h-3.5 w-3.5" /> One-Time Payment · Lifetime Access
        </div>
        <h1 className="text-2xl font-bold mt-1">Activate Your Lifetime License</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          CELE MASTERY uses a single one-time payment model with permanent lifetime access — no monthly subscriptions, no renewals, and no hidden tiers.
        </p>
      </div>

      {checking ? (
        <div className="surface-panel p-8 text-center text-sm text-[var(--ink-muted)]">
          Verifying server-side license session…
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
                  {activeLicense.redeemedByEmail} · License {activeLicense.codeMask}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-lg border p-3 bg-[var(--bg-canvas)]">
              <div className="text-[var(--ink-muted)]">Plan</div>
              <div className="font-semibold mt-0.5">Lifetime (One-Time)</div>
            </div>
            <div className="rounded-lg border p-3 bg-[var(--bg-canvas)]">
              <div className="text-[var(--ink-muted)]">Expiration</div>
              <div className="font-semibold mt-0.5 text-emerald-600">Never Expires</div>
            </div>
            <div className="rounded-lg border p-3 bg-[var(--bg-canvas)]">
              <div className="text-[var(--ink-muted)]">Devices Bound</div>
              <div className="font-semibold font-mono-num mt-0.5">
                {activeLicense.devices?.length ?? 1} / {activeLicense.maxDevices}
              </div>
            </div>
          </div>

          {activeLicense.devices && activeLicense.devices.length > 0 && (
            <div className="space-y-2 pt-2 border-t text-xs">
              <div className="font-semibold text-[var(--ink-muted)] uppercase tracking-wider text-[11px]">
                Registered Devices
              </div>
              {activeLicense.devices.map((d, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border px-3 py-2 bg-[var(--bg-canvas)]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Laptop className="h-3.5 w-3.5 text-[var(--accent)]" /> {d.deviceLabel}
                  </span>
                  <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                    Last seen {new Date(d.lastSeenAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white px-4 py-2.5 text-xs font-semibold hover:opacity-90"
            >
              Go to Student Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      ) : (
        <section className="surface-panel p-6 space-y-5">
          <form onSubmit={handleActivate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Lifetime Access Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="CELE-XXXX-XXXX-XXXX"
                className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-mono-num tracking-wider uppercase outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Student Email (Account Binding)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@email.com"
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan Dela Cruz"
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-semibold transition-smooth disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading ? "Validating on server…" : "Activate Lifetime Access"}
            </button>
          </form>

          <div className="rounded-lg border bg-[var(--bg-canvas)] p-4 text-xs text-[var(--ink-secondary)] space-y-1.5">
            <div className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[var(--accent)]" /> How Lifetime Activation Works
            </div>
            <p>1. Complete your one-time payment and receive your unique 16-character access code from an authorized CELE MASTERY administrator.</p>
            <p>2. Enter your code and email above. Validation happens on the server using hashed codes, rate limiting, and signed HttpOnly sessions.</p>
            <p>3. Once redeemed, your code binds permanently to your account with up to 2 registered devices and never expires.</p>
          </div>
        </section>
      )}
    </div>
  );
}
