"use client";

import React, { useState } from "react";
import { Bot, Send, Upload, FileImage, Sparkles, BookMarked } from "lucide-react";

const TUTOR_MODES = [
  "Beginner Explanation",
  "Detailed Engineering Explanation",
  "Board Exam Solution",
  "Step-by-Step Solver",
  "Formula Explanation",
  "Practice Question Generator",
  "Solution Checker",
  "Concept Comparison",
];

const QUICK_PROMPTS = [
  "Explain beam deflection using Area-Moment vs Conjugate Beam.",
  "How do I compute NSCP 2015 RC beam flexural strength φMn?",
  "Explain Manning's equation and most efficient rectangular channels.",
  "Summarize soil phase relationships (Se = wGs) for CELE HGE.",
];

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  provider?: string;
  citations?: { title: string; source: string; provenance: string }[];
}

export default function TutorPage() {
  const [mode, setMode] = useState(TUTOR_MODES[1]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Welcome to the CELE MASTERY AI Civil Engineering Tutor. Ask any question about MSTC, HGE, or PSAD — I retrieve from your imported Google Drive reviewers first, then verified CELE references, and always cite sources.",
    },
  ]);

  // Handwritten Solution Checker state
  const [problemContext, setProblemContext] = useState("");
  const [handwritingPreview, setHandwritingPreview] = useState<string | null>(null);
  const [handwritingMime, setHandwritingMime] = useState<string>("image/jpeg");
  const [checkingImage, setCheckingImage] = useState(false);
  const [handwritingResult, setHandwritingResult] = useState<string | null>(null);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    setInput("");
    const nextHistory: ChatMsg[] = [...messages, { role: "user", content: text }];
    setMessages(nextHistory);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          mode,
          history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || data.error || "Unable to respond.",
          provider: data.provider,
          citations: data.citations,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error contacting tutor endpoint: ${(err as Error).message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setHandwritingMime(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = () => setHandwritingPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const checkHandwrittenSolution = async () => {
    if (!handwritingPreview) return;
    setCheckingImage(true);
    setHandwritingResult(null);
    try {
      const res = await fetch("/api/ai/check-handwriting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: handwritingPreview,
          mimeType: handwritingMime,
          problemContext,
        }),
      });
      const data = await res.json();
      setHandwritingResult(data.analysis || data.error);
    } catch (err) {
      setHandwritingResult(`Error: ${(err as Error).message}`);
    } finally {
      setCheckingImage(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Civil Engineering Tutor &amp; Solution Checker</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          Grounded in your imported Drive reviewers and verified PRC CELE references. API keys stay strictly server-side.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 cols: Tutor Chat */}
        <section className="lg:col-span-8 surface-panel flex flex-col h-[72vh]">
          <div className="p-3.5 border-b flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold">
              <Bot className="h-4 w-4 text-[var(--accent)]" /> Explanation Mode:
            </div>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-lg border bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium"
            >
              {TUTOR_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-4 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#0B192C] dark:bg-blue-600 text-white ml-8"
                    : "border bg-[var(--bg-canvas)] mr-4"
                }`}
              >
                {m.content}
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-3 pt-2 border-t space-y-1">
                    <div className="text-[11px] font-semibold uppercase text-[var(--ink-muted)] flex items-center gap-1">
                      <BookMarked className="h-3 w-3" /> Grounded Sources
                    </div>
                    {m.citations.map((c, i) => (
                      <div key={i} className="text-[11px] text-[var(--ink-secondary)]">
                        [{i + 1}] <strong>{c.title}</strong> ({c.provenance} · {c.source})
                      </div>
                    ))}
                  </div>
                )}
                {m.provider && (
                  <div className="mt-2 text-[10px] font-mono-num text-[var(--ink-muted)]">
                    Engine: {m.provider}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="text-xs text-[var(--ink-muted)]">Retrieving CELE sources &amp; solving…</div>}
          </div>

          <div className="p-3 border-t space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendMessage(qp)}
                  className="rounded-md border bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  {qp}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a Civil Engineering concept, derivation, or board problem…"
                className="flex-1 rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold"
              >
                <Send className="h-3.5 w-3.5" /> Send
              </button>
            </form>
          </div>
        </section>

        {/* Right 4 cols: Handwritten Solution Checker */}
        <aside className="lg:col-span-4 surface-panel p-5 space-y-4">
          <div className="flex items-center gap-2">
            <FileImage className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold">Handwritten Solution Checker</h2>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            Upload a photo of your handwritten engineering calculation to verify formulas, substitutions, units, and locate the first error.
          </p>

          <div>
            <label className="block text-xs font-medium mb-1">Problem Statement (optional)</label>
            <textarea
              rows={2}
              value={problemContext}
              onChange={(e) => setProblemContext(e.target.value)}
              placeholder="Paste the problem text for higher accuracy…"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] p-2.5 text-xs outline-none"
            />
          </div>

          <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 cursor-pointer hover:bg-[var(--bg-subtle)] transition-smooth text-center">
            <Upload className="h-5 w-5 text-[var(--ink-muted)] mb-1.5" />
            <span className="text-xs font-medium">Upload handwritten solution (PNG/JPG)</span>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>

          {handwritingPreview && (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={handwritingPreview}
                alt="Handwritten solution preview"
                className="w-full max-h-48 object-contain rounded-lg border bg-black/5"
              />
              <button
                type="button"
                disabled={checkingImage}
                onClick={checkHandwrittenSolution}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white py-2 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {checkingImage ? "Analyzing handwriting…" : "Verify Handwritten Steps"}
              </button>
            </div>
          )}

          {handwritingResult && (
            <div className="rounded-lg border bg-[var(--bg-canvas)] p-3.5 text-xs whitespace-pre-wrap leading-relaxed">
              {handwritingResult}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
