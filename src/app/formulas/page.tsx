"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bookmark, Printer, Search, Star } from "lucide-react";
import { CELE_FORMULAS } from "@/data/formulas";
import { useCele } from "@/lib/storage";
import { MathBlock } from "@/components/MathBlock";

function FormulasContent() {
  const searchParams = useSearchParams();
  const { state, toggleFavoriteFormula } = useCele();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [group, setGroup] = useState<"ALL" | "MSTC" | "HGE" | "PSAD" | "FAV">(
    (searchParams.get("group") as "ALL" | "MSTC" | "HGE" | "PSAD") || "ALL"
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CELE_FORMULAS.filter((f) => {
      if (group === "FAV" && !state.favoriteFormulaIds.includes(f.id)) return false;
      if (group !== "ALL" && group !== "FAV" && f.examGroup !== group) return false;
      if (!q) return true;
      return `${f.name} ${f.application} ${f.notes} ${f.latex}`.toLowerCase().includes(q);
    });
  }, [query, group, state.favoriteFormulaIds]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold">Master Formula Library</h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Verified Civil Engineering equations with variable definitions, SI units, assumptions, and printable formula sheets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
        >
          <Printer className="h-3.5 w-3.5" /> Print Formula Sheet (PDF)
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <div className="flex items-center gap-2 rounded-lg border bg-[var(--bg-surface)] px-3 py-2 flex-1">
          <Search className="h-4 w-4 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search formulas (e.g., Manning, Mohr, Rankine, NSCP, Euler)…"
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "MSTC", "HGE", "PSAD", "FAV"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`rounded-lg px-3 py-2 text-xs font-medium border ${
                group === g
                  ? "bg-[#0B192C] dark:bg-blue-600 text-white border-transparent"
                  : "bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
              }`}
            >
              {g === "FAV" ? `Favorites (${state.favoriteFormulaIds.length})` : g}
            </button>
          ))}
        </div>
      </div>

      {/* Formula List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((f) => {
          const saved = state.favoriteFormulaIds.includes(f.id);
          return (
            <article key={f.id} className="surface-panel p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#0B192C] dark:bg-blue-600 text-white px-2 py-0.5 text-[10px] font-mono-num font-semibold">
                      {f.examGroup}
                    </span>
                    <span className="text-[11px] font-mono-num text-[var(--ink-muted)]">
                      Units: {f.units}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold mt-1.5">{f.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavoriteFormula(f.id)}
                  className={`no-print p-1.5 rounded-md border ${
                    saved ? "bg-amber-100 dark:bg-amber-950/60 text-amber-600" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {saved ? <Star className="h-4 w-4" fill="currentColor" /> : <Bookmark className="h-4 w-4" />}
                </button>
              </div>

              <MathBlock latex={f.latex} display copyable />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                {f.variables.map((v) => (
                  <div key={v.symbol} className="rounded bg-[var(--bg-canvas)] border px-2.5 py-1.5">
                    <MathBlock latex={v.symbol} /> — {v.meaning}{" "}
                    <span className="font-mono-num text-[var(--ink-muted)]">({v.unit})</span>
                  </div>
                ))}
              </div>

              <div className="text-xs text-[var(--ink-secondary)] space-y-1 pt-1">
                <div><strong>Application:</strong> {f.application}</div>
                <div><strong>Assumptions:</strong> {f.assumptions}</div>
                <div className="font-mono-num text-[11px] bg-[var(--bg-subtle)] rounded px-2.5 py-1.5">
                  Example: {f.exampleProblem}
                </div>
                <div className="text-[11px] text-[var(--ink-muted)]">Source: {f.sourceRef}</div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function FormulasPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--ink-muted)]">Loading formula library…</div>}>
      <FormulasContent />
    </Suspense>
  );
}
