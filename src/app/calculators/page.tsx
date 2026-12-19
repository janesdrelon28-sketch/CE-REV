"use client";

import React, { useState } from "react";
import { Calculator, ArrowRightLeft, RotateCcw, AlertCircle, History, BookOpen, Copy, Check } from "lucide-react";
import {
  calcConcreteQuantity,
  calcConsolidation,
  calcDarcyWeisbach,
  calcDistanceBearing,
  calcEarthworkVolume,
  calcEngEconomy,
  calcEulerBuckling,
  calcHorizontalCurve,
  calcManningChannel,
  calcMohrsCircle,
  calcPumpPower,
  calcQuadratic,
  calcRankineEarthPressure,
  calcRCBeamFlexure,
  calcSimplySupportedBeam,
  calcSoilPhase,
  calcStoppingSightDistance,
  CalcResult,
  convertUnit,
  UNIT_FACTORS,
  UnitCategory,
} from "@/lib/calculators";
import { MathBlock } from "@/components/MathBlock";
import {
  BeamSfdBmdDiagram,
  MohrsCircleDiagram,
  SoilPhaseDiagram,
} from "@/components/EngineeringDiagrams";
import { useCele } from "@/lib/storage";

interface CalcDef {
  id: string;
  category:
    | "Mathematics"
    | "Surveying"
    | "Structural"
    | "Hydraulics"
    | "Geotechnical"
    | "Transportation & Construction";
  name: string;
  formulaLatex: string;
  fields: { key: string; label: string; unit: string; defaultVal: string }[];
  run: (vals: Record<string, number>) => CalcResult;
}

const CALCULATORS: CalcDef[] = [
  // Structural
  {
    id: "beam-simply-supported",
    category: "Structural",
    name: "Simply Supported Beam (UDL + Midspan Point Load)",
    formulaLatex: "M_{\\max} = \\frac{wL^2}{8} + \\frac{PL}{4}, \\quad \\delta_{\\max} = \\frac{5wL^4}{384EI} + \\frac{PL^3}{48EI}",
    fields: [
      { key: "L", label: "Span Length L", unit: "m", defaultVal: "6" },
      { key: "w", label: "Uniform Load w", unit: "kN/m", defaultVal: "12" },
      { key: "P", label: "Midspan Load P", unit: "kN", defaultVal: "0" },
      { key: "E", label: "Modulus E", unit: "GPa", defaultVal: "200" },
      { key: "I", label: "Inertia I", unit: "×10⁶ mm⁴", defaultVal: "100" },
    ],
    run: (v) => calcSimplySupportedBeam(v.L, v.w, v.P, v.E, v.I),
  },
  {
    id: "rc-beam-flexure",
    category: "Structural",
    name: "RC Beam Flexural Capacity (NSCP 2015)",
    formulaLatex: "a = \\frac{A_s f_y}{0.85 f'_c b}, \\quad \\phi M_n = \\phi A_s f_y (d - a/2)",
    fields: [
      { key: "b", label: "Width b", unit: "mm", defaultVal: "300" },
      { key: "d", label: "Effective Depth d", unit: "mm", defaultVal: "500" },
      { key: "As", label: "Steel Area As", unit: "mm²", defaultVal: "1500" },
      { key: "fc", label: "Concrete f'c", unit: "MPa", defaultVal: "28" },
      { key: "fy", label: "Steel fy", unit: "MPa", defaultVal: "415" },
    ],
    run: (v) => calcRCBeamFlexure(v.b, v.d, v.As, v.fc, v.fy),
  },
  {
    id: "mohr-circle",
    category: "Structural",
    name: "Mohr's Circle (Principal Stresses & τmax)",
    formulaLatex: "\\sigma_{1,2} = \\frac{\\sigma_x + \\sigma_y}{2} \\pm \\sqrt{\\left(\\frac{\\sigma_x - \\sigma_y}{2}\\right)^2 + \\tau_{xy}^2}",
    fields: [
      { key: "sx", label: "Normal Stress σx", unit: "MPa", defaultVal: "80" },
      { key: "sy", label: "Normal Stress σy", unit: "MPa", defaultVal: "20" },
      { key: "txy", label: "Shear Stress τxy", unit: "MPa", defaultVal: "40" },
    ],
    run: (v) => calcMohrsCircle(v.sx, v.sy, v.txy),
  },
  {
    id: "euler-buckling",
    category: "Structural",
    name: "Euler Column Buckling Load",
    formulaLatex: "P_{cr} = \\frac{\\pi^2 E I}{(KL)^2}",
    fields: [
      { key: "E", label: "Modulus E", unit: "GPa", defaultVal: "200" },
      { key: "I", label: "Min Inertia I", unit: "×10⁶ mm⁴", defaultVal: "10" },
      { key: "K", label: "Effective Length Factor K", unit: "-", defaultVal: "1" },
      { key: "L", label: "Length L", unit: "m", defaultVal: "4" },
    ],
    run: (v) => calcEulerBuckling(v.E, v.I, v.K, v.L),
  },
  // Hydraulics
  {
    id: "darcy-weisbach",
    category: "Hydraulics",
    name: "Darcy-Weisbach Pipe Head Loss & Reynolds",
    formulaLatex: "h_f = f \\frac{L}{D} \\frac{V^2}{2g}",
    fields: [
      { key: "f", label: "Friction Factor f", unit: "-", defaultVal: "0.02" },
      { key: "L", label: "Pipe Length L", unit: "m", defaultVal: "500" },
      { key: "D", label: "Diameter D", unit: "m", defaultVal: "0.3" },
      { key: "V", label: "Mean Velocity V", unit: "m/s", defaultVal: "2.0" },
    ],
    run: (v) => calcDarcyWeisbach(v.f, v.L, v.D, v.V),
  },
  {
    id: "manning-channel",
    category: "Hydraulics",
    name: "Manning's Open Channel Flow (Rect / Trapezoidal)",
    formulaLatex: "Q = \\frac{1}{n} A R^{2/3} S^{1/2}",
    fields: [
      { key: "b", label: "Bottom Width b", unit: "m", defaultVal: "3.0" },
      { key: "d", label: "Flow Depth d", unit: "m", defaultVal: "1.5" },
      { key: "z", label: "Side Slope z (0=Rect)", unit: "H:1V", defaultVal: "0" },
      { key: "n", label: "Manning's n", unit: "-", defaultVal: "0.015" },
      { key: "S", label: "Bed Slope S", unit: "m/m", defaultVal: "0.001" },
    ],
    run: (v) => calcManningChannel(v.b, v.d, v.z, v.n, v.S),
  },
  {
    id: "pump-power",
    category: "Hydraulics",
    name: "Pump Brake Power & Horsepower",
    formulaLatex: "P_{\\text{in}} = \\frac{\\gamma Q H}{\\eta}",
    fields: [
      { key: "Q", label: "Discharge Q", unit: "m³/s", defaultVal: "0.05" },
      { key: "H", label: "Total Dynamic Head H", unit: "m", defaultVal: "29" },
      { key: "eff", label: "Pump Efficiency η", unit: "%", defaultVal: "80" },
    ],
    run: (v) => calcPumpPower(v.Q, v.H, v.eff),
  },
  // Geotechnical
  {
    id: "soil-phase",
    category: "Geotechnical",
    name: "Soil Phase Relationships Solver",
    formulaLatex: "S e = w G_s, \\quad \\gamma_d = \\frac{G_s \\gamma_w}{1+e}",
    fields: [
      { key: "Gs", label: "Specific Gravity Gs", unit: "-", defaultVal: "2.68" },
      { key: "w", label: "Moisture Content w", unit: "%", defaultVal: "18" },
      { key: "S", label: "Saturation S", unit: "%", defaultVal: "80" },
    ],
    run: (v) => calcSoilPhase(v.Gs, v.w, v.S),
  },
  {
    id: "consolidation",
    category: "Geotechnical",
    name: "1D Clay Consolidation Settlement",
    formulaLatex: "S_c = \\frac{C_c H_0}{1+e_0} \\log_{10}\\frac{\\sigma'_0 + \\Delta\\sigma'}{\\sigma'_0}",
    fields: [
      { key: "H0", label: "Clay Layer H0", unit: "m", defaultVal: "4" },
      { key: "e0", label: "Initial Void Ratio e0", unit: "-", defaultVal: "0.9" },
      { key: "Cc", label: "Compression Index Cc", unit: "-", defaultVal: "0.3" },
      { key: "s0", label: "Initial Stress σ'0", unit: "kPa", defaultVal: "100" },
      { key: "ds", label: "Stress Increase Δσ'", unit: "kPa", defaultVal: "50" },
    ],
    run: (v) => calcConsolidation(v.H0, v.e0, v.Cc, v.s0, v.ds),
  },
  {
    id: "rankine-earth",
    category: "Geotechnical",
    name: "Rankine Lateral Earth Pressure",
    formulaLatex: "K_a = \\tan^2(45^\\circ - \\phi'/2), \\quad P_a = \\frac{1}{2}\\gamma H^2 K_a",
    fields: [
      { key: "phi", label: "Friction Angle φ'", unit: "deg", defaultVal: "30" },
      { key: "gamma", label: "Soil Unit Weight γ", unit: "kN/m³", defaultVal: "18" },
      { key: "H", label: "Wall Height H", unit: "m", defaultVal: "5" },
      { key: "c", label: "Cohesion c' (0=sand)", unit: "kPa", defaultVal: "0" },
    ],
    run: (v) => calcRankineEarthPressure(v.phi, v.gamma, v.H, v.c),
  },
  // Surveying
  {
    id: "horizontal-curve",
    category: "Surveying",
    name: "Simple Horizontal Curve Layout",
    formulaLatex: "T = R\\tan(I/2), \\quad L = R \\cdot I_{\\text{rad}}",
    fields: [
      { key: "R", label: "Radius R", unit: "m", defaultVal: "300" },
      { key: "I", label: "Intersection Angle I", unit: "deg", defaultVal: "36" },
      { key: "pi", label: "Sta. PI (meters)", unit: "m", defaultVal: "10450" },
    ],
    run: (v) => calcHorizontalCurve(v.R, v.I, v.pi),
  },
  {
    id: "distance-bearing",
    category: "Surveying",
    name: "Coordinate Distance & Bearing",
    formulaLatex: "D = \\sqrt{(N_2-N_1)^2 + (E_2-E_1)^2}",
    fields: [
      { key: "n1", label: "Northing N1", unit: "m", defaultVal: "100" },
      { key: "e1", label: "Easting E1", unit: "m", defaultVal: "200" },
      { key: "n2", label: "Northing N2", unit: "m", defaultVal: "130" },
      { key: "e2", label: "Easting E2", unit: "m", defaultVal: "240" },
    ],
    run: (v) => calcDistanceBearing(v.n1, v.e1, v.n2, v.e2),
  },
  {
    id: "earthwork-volume",
    category: "Surveying",
    name: "Earthwork Volume (Prismoidal & End Area)",
    formulaLatex: "V_p = \\frac{L}{6}(A_1 + 4A_m + A_2)",
    fields: [
      { key: "L", label: "Distance L", unit: "m", defaultVal: "20" },
      { key: "A1", label: "Area A1", unit: "m²", defaultVal: "42" },
      { key: "Am", label: "Midsection Area Am", unit: "m²", defaultVal: "50" },
      { key: "A2", label: "Area A2", unit: "m²", defaultVal: "64" },
    ],
    run: (v) => calcEarthworkVolume(v.L, v.A1, v.Am, v.A2),
  },
  // Transportation & Construction
  {
    id: "ssd-calculator",
    category: "Transportation & Construction",
    name: "AASHTO Stopping Sight Distance (SSD)",
    formulaLatex: "SSD = 0.278Vt + \\frac{V^2}{254(f + G)}",
    fields: [
      { key: "V", label: "Design Speed V", unit: "km/h", defaultVal: "80" },
      { key: "t", label: "Reaction Time t", unit: "s", defaultVal: "2.5" },
      { key: "f", label: "Friction Factor f", unit: "-", defaultVal: "0.35" },
      { key: "G", label: "Grade (+up / -down)", unit: "%", defaultVal: "-3" },
    ],
    run: (v) => calcStoppingSightDistance(v.V, v.t, v.f, v.G),
  },
  {
    id: "concrete-mix",
    category: "Transportation & Construction",
    name: "DPWH Class A Concrete Material Takeoff",
    formulaLatex: "\\text{Bags} = \\lceil 9.0 \\cdot V \\rceil, \\; \\text{Sand} = 0.5V, \\; \\text{Gravel} = 1.0V",
    fields: [{ key: "V", label: "Concrete Volume", unit: "m³", defaultVal: "10" }],
    run: (v) => calcConcreteQuantity(v.V, "A"),
  },
  // Mathematics
  {
    id: "quadratic-solver",
    category: "Mathematics",
    name: "Quadratic Equation Solver (Real & Complex)",
    formulaLatex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
    fields: [
      { key: "a", label: "Coefficient a", unit: "", defaultVal: "1" },
      { key: "b", label: "Coefficient b", unit: "", defaultVal: "-5" },
      { key: "c", label: "Coefficient c", unit: "", defaultVal: "6" },
    ],
    run: (v) => calcQuadratic(v.a, v.b, v.c),
  },
  {
    id: "eng-economy",
    category: "Mathematics",
    name: "Engineering Economy (F/P & Capital Recovery A/P)",
    formulaLatex: "A = P\\frac{i(1+i)^n}{(1+i)^n - 1}",
    fields: [
      { key: "P", label: "Principal P", unit: "PHP", defaultVal: "500000" },
      { key: "i", label: "Interest Rate i", unit: "%", defaultVal: "8" },
      { key: "n", label: "Periods n", unit: "yrs", defaultVal: "5" },
    ],
    run: (v) => calcEngEconomy(v.P, v.i, v.n),
  },
];

export default function CalculatorsPage() {
  const { state, addCalculatorHistory, savePersonalNote } = useCele();
  const [catFilter, setCatFilter] = useState<string>("ALL");
  const [selected, setSelected] = useState<CalcDef>(CALCULATORS[0]);
  const [inputs, setInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(CALCULATORS[0].fields.map((f) => [f.key, f.defaultVal]))
  );
  const [result, setResult] = useState<CalcResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);
  const [savedToNote, setSavedToNote] = useState(false);

  // Unit Checker state
  const [unitCat, setUnitCat] = useState<UnitCategory>("pressure");
  const [unitVal, setUnitVal] = useState("1");
  const [fromU, setFromU] = useState("MPa");
  const [toU, setToU] = useState("psi");

  const selectCalc = (c: CalcDef) => {
    setSelected(c);
    setInputs(Object.fromEntries(c.fields.map((f) => [f.key, f.defaultVal])));
    setResult(null);
    setError(null);
  };

  const handleCompute = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const numeric: Record<string, number> = {};
      for (const f of selected.fields) {
        numeric[f.key] = parseFloat(inputs[f.key]);
      }
      const res = selected.run(numeric);
      setResult(res);
      const top = res.outputs.find((o) => o.highlight) || res.outputs[0];
      if (top) {
        addCalculatorHistory(selected.id, selected.name, `${top.label}: ${top.value} ${top.unit}`);
      }
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    }
  };

  const categories = [
    "ALL",
    "Structural",
    "Hydraulics",
    "Geotechnical",
    "Surveying",
    "Transportation & Construction",
    "Mathematics",
  ];

  const unitKeys = Object.keys(UNIT_FACTORS[unitCat]);
  let convertedStr = "";
  try {
    const val = parseFloat(unitVal);
    if (Number.isFinite(val)) {
      convertedStr = convertUnit(val, unitCat, fromU, toU).toPrecision(6);
    }
  } catch {
    convertedStr = "Incompatible";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Engineering Calculator Center &amp; Unit Checker</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          Unit-tested Civil Engineering solvers with step-by-step KaTeX derivations, interactive SVG diagrams, and dimensional conversion.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
              catFilter === cat
                ? "bg-[#0B192C] dark:bg-blue-600 text-white border-transparent"
                : "bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calculator Selector */}
        <aside className="lg:col-span-4 space-y-2 max-h-[75vh] overflow-y-auto pr-1">
          {CALCULATORS.filter((c) => catFilter === "ALL" || c.category === catFilter).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCalc(c)}
              className={`w-full text-left surface-panel p-3.5 transition-smooth ${
                selected.id === c.id ? "ring-2 ring-[var(--accent)]" : "hover:bg-[var(--bg-subtle)]"
              }`}
            >
              <div className="text-[10px] font-mono-num uppercase font-semibold text-[var(--accent)]">
                {c.category}
              </div>
              <div className="text-xs font-semibold mt-0.5">{c.name}</div>
            </button>
          ))}
        </aside>

        {/* Active Calculator Workbench */}
        <section className="lg:col-span-8 space-y-5">
          <div className="surface-panel p-6 space-y-5">
            <div>
              <div className="text-xs font-mono-num text-[var(--accent)] font-semibold">
                {selected.category}
              </div>
              <h2 className="text-lg font-bold mt-0.5">{selected.name}</h2>
            </div>

            <MathBlock latex={selected.formulaLatex} display copyable />

            <form onSubmit={handleCompute} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {selected.fields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-medium mb-1">
                      {f.label} {f.unit && <span className="text-[var(--ink-muted)]">({f.unit})</span>}
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={inputs[f.key] ?? ""}
                      onChange={(e) => setInputs((prev) => ({ ...prev, [f.key]: e.target.value }))}
                      className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-sm font-mono-num outline-none"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold hover:opacity-90"
                >
                  <Calculator className="h-3.5 w-3.5" /> Calculate
                </button>
                <button
                  type="button"
                  onClick={() => selectCalc(selected)}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
            </form>

            {/* Live Interactive Diagrams for Key Solvers */}
            {selected.id === "beam-simply-supported" && (
              <BeamSfdBmdDiagram
                L={parseFloat(inputs.L) || 6}
                w={parseFloat(inputs.w) || 0}
                P={parseFloat(inputs.P) || 0}
              />
            )}
            {selected.id === "mohr-circle" && (
              <MohrsCircleDiagram
                sx={parseFloat(inputs.sx) || 0}
                sy={parseFloat(inputs.sy) || 0}
                txy={parseFloat(inputs.txy) || 0}
              />
            )}
            {selected.id === "soil-phase" && (
              <SoilPhaseDiagram
                Gs={parseFloat(inputs.Gs) || 2.68}
                wPct={parseFloat(inputs.w) || 18}
                SPct={parseFloat(inputs.S) || 80}
              />
            )}

            {error && (
              <div className="rounded-lg border border-red-400 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            {result && (
              <div className="space-y-4 pt-4 border-t">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.outputs.map((o) => (
                    <div
                      key={o.label}
                      className={`rounded-lg border p-3.5 ${
                        o.highlight
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <div className="text-[11px] text-[var(--ink-muted)]">{o.label}</div>
                      <div className="text-lg font-bold font-mono-num mt-0.5">
                        {o.value} <span className="text-xs font-normal">{o.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {result.warning && (
                  <div className="rounded-lg border border-amber-400 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-800 dark:text-amber-200">
                    {result.warning}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Step-by-Step Derivation
                  </div>
                  {result.steps.map((st, i) => (
                    <div key={i} className="rounded-lg border p-3 bg-[var(--bg-canvas)] text-xs space-y-1">
                      <div className="font-semibold">{st.label}</div>
                      <MathBlock latex={st.formula} />
                      <div className="font-mono-num text-[var(--accent)]">= {st.value}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-[11px] text-[var(--ink-muted)]">
                  <span>Assumptions: {result.assumptions}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const txt = result.outputs.map((o) => `${o.label}: ${o.value} ${o.unit}`).join("\n");
                        navigator.clipboard?.writeText(`${selected.name}\n${txt}`);
                        setCopiedResult(true);
                        setTimeout(() => setCopiedResult(false), 1500);
                      }}
                      className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      {copiedResult ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      {copiedResult ? "Copied" : "Copy Results"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = result.outputs.map((o) => `${o.label}: ${o.value} ${o.unit}`).join("\n");
                        savePersonalNote({
                          title: `Calc: ${selected.name}`,
                          folder: "Calculator Solutions",
                          tags: [selected.category.toLowerCase(), "calculation"],
                          content: `${txt}\n\nAssumptions: ${result.assumptions}`,
                          bookmarked: false,
                        });
                        setSavedToNote(true);
                        setTimeout(() => setSavedToNote(false), 1800);
                      }}
                      className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                    >
                      <BookOpen className="h-3 w-3" /> {savedToNote ? "Saved to Notebook!" : "Save to Notebook"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Persistent Calculation History & Civil Engineering Reference Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="surface-panel p-5 space-y-3">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[var(--accent)]" />
                <h3 className="text-sm font-bold">Saved Calculation History ({state.calculatorHistory.length})</h3>
              </div>
              {state.calculatorHistory.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)]">Run any calculator above to log its results here automatically.</p>
              ) : (
                <ul className="space-y-2 max-h-44 overflow-y-auto text-xs">
                  {state.calculatorHistory.slice(0, 8).map((h) => (
                    <li key={h.id} className="rounded-lg border bg-[var(--bg-canvas)] p-2.5">
                      <div className="font-semibold">{h.calculatorName}</div>
                      <div className="font-mono-num text-[var(--accent)] mt-0.5">{h.summary}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="surface-panel p-5 space-y-3">
              <h3 className="text-sm font-bold">NSCP / Civil Material Constants</h3>
              <div className="text-xs divide-y font-mono-num">
                <div className="py-1.5 flex justify-between"><span>Structural Steel (Es)</span><span>200,000 MPa</span></div>
                <div className="py-1.5 flex justify-between"><span>Concrete Unit Weight (γc)</span><span>24.0 kN/m³</span></div>
                <div className="py-1.5 flex justify-between"><span>Water Unit Weight (γw)</span><span>9.81 kN/m³</span></div>
                <div className="py-1.5 flex justify-between"><span>Steel Density (ρs)</span><span>7,850 kg/m³</span></div>
                <div className="py-1.5 flex justify-between"><span>Gravity (g)</span><span>9.81 m/s²</span></div>
                <div className="py-1.5 flex justify-between"><span>Ø16 / Ø20 / Ø25 Bar Area</span><span>201 / 314 / 491 mm²</span></div>
              </div>
            </div>
          </div>

          {/* Integrated Unit & Dimensional Consistency Checker */}
          <div className="surface-panel p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4 text-[var(--accent)]" />
              <h3 className="text-sm font-bold">Engineering Unit &amp; Dimensional Converter</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block mb-1 text-[var(--ink-muted)]">Dimension</label>
                <select
                  value={unitCat}
                  onChange={(e) => {
                    const next = e.target.value as UnitCategory;
                    setUnitCat(next);
                    const keys = Object.keys(UNIT_FACTORS[next]);
                    setFromU(keys[0]);
                    setToU(keys[1] || keys[0]);
                  }}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-2.5 py-2"
                >
                  {Object.keys(UNIT_FACTORS).map((c) => (
                    <option key={c} value={c}>
                      {c.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[var(--ink-muted)]">Value</label>
                <input
                  type="number"
                  step="any"
                  value={unitVal}
                  onChange={(e) => setUnitVal(e.target.value)}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-2.5 py-2 font-mono-num"
                />
              </div>
              <div>
                <label className="block mb-1 text-[var(--ink-muted)]">From</label>
                <select
                  value={fromU}
                  onChange={(e) => setFromU(e.target.value)}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-2.5 py-2"
                >
                  {unitKeys.map((u) => (
                    <option key={u} value={u}>
                      {UNIT_FACTORS[unitCat][u].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-1 text-[var(--ink-muted)]">To</label>
                <select
                  value={toU}
                  onChange={(e) => setToU(e.target.value)}
                  className="w-full rounded-lg border bg-[var(--bg-canvas)] px-2.5 py-2"
                >
                  {unitKeys.map((u) => (
                    <option key={u} value={u}>
                      {UNIT_FACTORS[unitCat][u].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-mono-num font-bold">
              {unitVal} {fromU} = <span className="text-[var(--accent)]">{convertedStr} {toU}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
