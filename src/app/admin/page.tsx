"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Shield,
  KeyRound,
  Megaphone,
  FileText,
  Activity,
  Plus,
  Copy,
  Check,
  Ban,
  RotateCcw,
  Download,
  LogOut,
  Trash2,
  Lock,
} from "lucide-react";

interface SafeLicense {
  id: string;
  codeMask: string;
  status: "unredeemed" | "active" | "revoked";
  maxDevices: number;
  paymentReference: string;
  isComplimentary: boolean;
  redeemedByEmail: string | null;
  redeemedByName: string | null;
  redeemedAt: string | null;
  revokedAt: string | null;
  revokeReason: string | null;
  devicesCount: number;
  createdAt: string;
}

interface Announcement {
  id: string;
  title: string;
  body: string;
  category: string;
  createdAt: string;
}

interface ReviewerDoc {
  id: string;
  title: string;
  description: string;
  examGroup: string;
  folderName: string;
  filename: string;
  fileSizeBytes: number;
  updatedAt: string;
}

interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export default function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [secretInput, setSecretInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<"licenses" | "announcements" | "reviewers" | "audit">("licenses");
  const [licenses, setLicenses] = useState<SafeLicense[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [reviewers, setReviewers] = useState<ReviewerDoc[]>([]);

  // Bulk license generator
  const [genCount, setGenCount] = useState(1);
  const [genMaxDevices, setGenMaxDevices] = useState(2);
  const [genPaymentRef, setGenPaymentRef] = useState("GCASH-ONE-TIME");
  const [genComplimentary, setGenComplimentary] = useState(false);
  const [freshCodes, setFreshCodes] = useState<string[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Announcement form
  const [annTitle, setAnnTitle] = useState("");
  const [annCategory, setAnnCategory] = useState("Platform Update");
  const [annBody, setAnnBody] = useState("");

  // Reviewer doc form
  const [revTitle, setRevTitle] = useState("");
  const [revGroup, setRevGroup] = useState("PSAD");
  const [revFolder, setRevFolder] = useState("03. Structural Analysis & Design (35%)");
  const [revFilename, setRevFilename] = useState("");
  const [revDesc, setRevDesc] = useState("");

  const loadAdminData = async () => {
    const [licRes, contentRes] = await Promise.all([
      fetch("/api/admin/licenses"),
      fetch("/api/admin/content"),
    ]);
    if (licRes.ok) {
      const d = await licRes.json();
      setLicenses(d.licenses || []);
      setAuditLogs(d.auditLogs || []);
    }
    if (contentRes.ok) {
      const c = await contentRes.json();
      setAnnouncements(c.announcements || []);
      setReviewers(c.reviewers || []);
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        if (d.authenticated) loadAdminData();
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: secretInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Authentication failed.");
      return;
    }
    setSecretInput("");
    setAuthenticated(true);
    loadAdminData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setLicenses([]);
    setFreshCodes([]);
  };

  const handleIssueCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/licenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        count: genCount,
        maxDevices: genMaxDevices,
        paymentReference: genPaymentRef,
        isComplimentary: genComplimentary,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setFreshCodes(data.plaintextCodes || []);
      loadAdminData();
    }
  };

  const handleLicenseAction = async (licenseId: string, action: "revoke" | "reset_devices") => {
    await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        licenseId,
        action,
        reason: action === "revoke" ? "Revoked by administrator" : undefined,
      }),
    });
    loadAdminData();
  };

  const exportLicensesCsv = () => {
    const header = "CodeMask,Status,PaymentRef,Email,Devices,MaxDevices,CreatedAt\n";
    const rows = licenses
      .map(
        (l) =>
          `"${l.codeMask}","${l.status}","${l.paymentReference}","${l.redeemedByEmail || ""}",${l.devicesCount},${l.maxDevices},"${l.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cele-mastery-licenses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "announcement",
        title: annTitle,
        category: annCategory,
        body: annBody,
      }),
    });
    if (res.ok) {
      setAnnTitle("");
      setAnnBody("");
      loadAdminData();
    }
  };

  const handleAddReviewer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "reviewer",
        title: revTitle,
        examGroup: revGroup,
        folderName: revFolder,
        filename: revFilename || "reviewer.pdf",
        description: revDesc,
        fileSizeBytes: 215000,
      }),
    });
    if (res.ok) {
      setRevTitle("");
      setRevFilename("");
      setRevDesc("");
      loadAdminData();
    }
  };

  const handleDeleteContent = async (kind: "announcement" | "reviewer", id: string) => {
    await fetch(`/api/admin/content?kind=${kind}&id=${id}`, { method: "DELETE" });
    loadAdminData();
  };

  if (checking) {
    return <div className="p-8 text-sm text-[var(--ink-muted)]">Checking administrator session…</div>;
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto mt-10 surface-panel p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white flex items-center justify-center">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Administrator Console</h1>
            <p className="text-xs text-[var(--ink-muted)]">
              Server-side verified access for licensing &amp; content management
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Administrator Passphrase (<code className="font-mono-num">ADMIN_ACCESS_SECRET</code>)
            </label>
            <input
              type="password"
              required
              value={secretInput}
              onChange={(e) => setSecretInput(e.target.value)}
              placeholder="Enter admin secret…"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
          {authError && (
            <div className="rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/40 p-2.5 text-xs text-red-700 dark:text-red-300">
              {authError}
            </div>
          )}
          <button
            type="submit"
            className="w-full rounded-lg bg-[#0F172A] dark:bg-blue-600 text-white py-2.5 text-sm font-semibold hover:opacity-90 cursor-pointer"
          >
            Sign In to Admin Dashboard
          </button>
        </form>
      </div>
    );
  }

  const filteredLicenses = licenses.filter(
    (l) => statusFilter === "ALL" || l.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <Shield className="h-3.5 w-3.5" /> Administrator Console
          </div>
          <h1 className="text-2xl font-bold mt-0.5">Lifetime Licensing &amp; Content Management</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
          >
            Open Student Dashboard
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out Admin
          </button>
        </div>
      </div>

      {/* Admin KPI Strip */}
      <section className="surface-panel grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x">
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Total Lifetime Codes</div>
          <div className="text-2xl font-bold font-mono-num mt-1">{licenses.length}</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Active Licensed Students</div>
          <div className="text-2xl font-bold font-mono-num text-emerald-600 mt-1">
            {licenses.filter((l) => l.status === "active").length}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Published Reviewers</div>
          <div className="text-2xl font-bold font-mono-num mt-1">{reviewers.length}</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[var(--ink-muted)]">Announcements</div>
          <div className="text-2xl font-bold font-mono-num mt-1">{announcements.length}</div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "licenses" as const, label: "Lifetime Licenses", icon: KeyRound },
          { id: "announcements" as const, label: "Announcements CMS", icon: Megaphone },
          { id: "reviewers" as const, label: "Reviewer PDFs CMS", icon: FileText },
          { id: "audit" as const, label: "Security Audit Log", icon: Activity },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
              tab === id
                ? "bg-[#0F172A] dark:bg-blue-600 text-white border-transparent"
                : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: LIFETIME LICENSES */}
      {tab === "licenses" && (
        <div className="space-y-6">
          <form onSubmit={handleIssueCodes} className="surface-panel p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[var(--accent)]" /> Generate One-Time Lifetime Access Codes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Quantity (1–100)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={genCount}
                  onChange={(e) => setGenCount(Number(e.target.value))}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 font-mono-num"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Max Devices / License</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={genMaxDevices}
                  onChange={(e) => setGenMaxDevices(Number(e.target.value))}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 font-mono-num"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Payment Verification Ref</label>
                <input
                  type="text"
                  value={genPaymentRef}
                  onChange={(e) => setGenPaymentRef(e.target.value)}
                  placeholder="GCash / Bank Ref #"
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2"
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={genComplimentary}
                    onChange={(e) => setGenComplimentary(e.target.checked)}
                  />
                  <span>Complimentary / Admin Grant</span>
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Generate Lifetime Code(s)
            </button>

            {freshCodes.length > 0 && (
              <div className="rounded-lg border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                    Cryptographically signed codes ready to send (works immediately on Netlify):
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(freshCodes.join("\n"));
                      setCopiedCode("ALL");
                      setTimeout(() => setCopiedCode(null), 1500);
                    }}
                    className="inline-flex items-center gap-1 rounded border bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] cursor-pointer"
                  >
                    {copiedCode === "ALL" ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedCode === "ALL" ? "Copied All" : "Copy All"}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {freshCodes.map((c) => (
                    <div
                      key={c}
                      className="flex items-center justify-between rounded border bg-[var(--bg-surface)] px-3 py-1.5 font-mono-num text-xs font-bold"
                    >
                      <span>{c}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(c);
                          setCopiedCode(c);
                          setTimeout(() => setCopiedCode(null), 1500);
                        }}
                        className="inline-flex items-center gap-1 text-[var(--accent)] cursor-pointer"
                      >
                        {copiedCode === c ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedCode === c ? "Copied" : "Copy"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>

          <section className="surface-panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {(["ALL", "unredeemed", "active", "revoked"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium capitalize cursor-pointer ${
                      statusFilter === st ? "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]" : ""
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={exportLicensesCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>

            {filteredLicenses.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)] py-6 text-center">
                No licenses match this filter. Generate your first lifetime code above.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b text-[var(--ink-muted)]">
                    <tr>
                      <th className="py-2 pr-3">Code Mask</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Bound Student</th>
                      <th className="py-2 pr-3">Devices</th>
                      <th className="py-2 pr-3">Payment Ref</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredLicenses.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 pr-3 font-mono-num font-semibold">{l.codeMask}</td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              l.status === "active"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : l.status === "revoked"
                                ? "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">
                          {l.redeemedByEmail || <span className="text-[var(--ink-muted)]">Unredeemed</span>}
                        </td>
                        <td className="py-2.5 pr-3 font-mono-num">
                          {l.devicesCount}/{l.maxDevices}
                        </td>
                        <td className="py-2.5 pr-3 font-mono-num text-[var(--ink-muted)]">
                          {l.paymentReference}
                        </td>
                        <td className="py-2.5 flex items-center gap-2">
                          {l.status === "active" && (
                            <button
                              type="button"
                              onClick={() => handleLicenseAction(l.id, "reset_devices")}
                              className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" /> Reset Devices
                            </button>
                          )}
                          {l.status !== "revoked" && (
                            <button
                              type="button"
                              onClick={() => handleLicenseAction(l.id, "revoke")}
                              className="inline-flex items-center gap-1 text-red-600 hover:underline cursor-pointer"
                            >
                              <Ban className="h-3 w-3" /> Revoke
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENTS CMS */}
      {tab === "announcements" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handlePublishAnnouncement} className="lg:col-span-5 surface-panel p-5 space-y-3">
            <h2 className="text-sm font-bold">Publish Student Announcement</h2>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title…"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <select
              value={annCategory}
              onChange={(e) => setAnnCategory(e.target.value)}
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            >
              <option value="Platform Update">Platform Update</option>
              <option value="New Reviewer">New Reviewer</option>
              <option value="New Questions">New Questions</option>
              <option value="Notice">Notice</option>
            </select>
            <textarea
              rows={4}
              required
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Write update details for students…"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] p-3 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Publish to Dashboard
            </button>
          </form>

          <section className="lg:col-span-7 space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="surface-panel p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono-num font-bold uppercase text-[var(--accent)]">
                    {a.category}
                  </span>
                  <h3 className="text-sm font-bold">{a.title}</h3>
                  <p className="text-xs text-[var(--ink-secondary)]">{a.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteContent("announcement", a.id)}
                  className="p-1.5 text-[var(--ink-muted)] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB 3: REVIEWER PDFs CMS */}
      {tab === "reviewers" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddReviewer} className="lg:col-span-5 surface-panel p-5 space-y-3">
            <h2 className="text-sm font-bold">Register Reviewer PDF Document</h2>
            <input
              type="text"
              required
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
              placeholder="Document title…"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={revGroup}
                onChange={(e) => setRevGroup(e.target.value)}
                className="rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs"
              >
                <option value="PSAD">PSAD (35%)</option>
                <option value="MSTC">MSTC (35%)</option>
                <option value="HGE">HGE (30%)</option>
                <option value="GENERAL">GENERAL</option>
              </select>
              <input
                type="text"
                value={revFilename}
                onChange={(e) => setRevFilename(e.target.value)}
                placeholder="filename.pdf"
                className="rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs font-mono-num"
              />
            </div>
            <input
              type="text"
              value={revFolder}
              onChange={(e) => setRevFolder(e.target.value)}
              placeholder="Folder hierarchy name"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={revDesc}
              onChange={(e) => setRevDesc(e.target.value)}
              placeholder="Document description…"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] p-3 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Add to Reviewer Library
            </button>
          </form>

          <section className="lg:col-span-7 space-y-3">
            {reviewers.map((r) => (
              <div key={r.id} className="surface-panel p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[10px] font-mono-num font-bold text-[var(--accent)]">
                    {r.examGroup} · {r.folderName}
                  </div>
                  <h3 className="text-sm font-bold">{r.title}</h3>
                  <p className="text-xs text-[var(--ink-secondary)]">{r.description}</p>
                  <div className="text-[11px] font-mono-num text-[var(--ink-muted)]">
                    {r.filename} · {(r.fileSizeBytes / 1024).toFixed(0)} KB
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteContent("reviewer", r.id)}
                  className="p-1.5 text-[var(--ink-muted)] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB 4: AUDIT LOG */}
      {tab === "audit" && (
        <section className="surface-panel p-5 space-y-3">
          <h2 className="text-sm font-bold">Administrative &amp; Licensing Audit Trail</h2>
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">No audit events recorded yet.</p>
          ) : (
            <ul className="divide-y text-xs">
              {auditLogs.map((log) => (
                <li key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-mono-num font-bold text-[var(--accent)] mr-2">{log.action}</span>
                    <span>{log.target}</span>
                    <span className="text-[var(--ink-muted)] ml-2">by {log.actor}</span>
                  </div>
                  <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
