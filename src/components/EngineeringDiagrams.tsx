"use client";

import React from "react";

export function BeamSfdBmdDiagram({ L, w, P }: { L: number; w: number; P: number }) {
  const safeL = Math.max(1, L);
  const R = (w * safeL) / 2 + P / 2;
  const Mmax = (w * safeL * safeL) / 8 + (P * safeL) / 4;

  return (
    <div className="rounded-lg border p-4 drafting-grid bg-[var(--bg-surface)]">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
        Interactive Beam Loading, SFD & BMD Preview
      </div>
      <svg viewBox="0 0 420 210" className="w-full h-auto max-h-56">
        {/* Beam */}
        <line x1="40" y1="42" x2="380" y2="42" stroke="currentColor" strokeWidth="4" />
        {/* Supports */}
        <polygon points="40,44 30,60 50,60" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="380" cy="52" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
        {/* UDL arrows */}
        {w > 0 &&
          Array.from({ length: 9 }).map((_, i) => {
            const x = 40 + i * 42.5;
            return (
              <g key={i} stroke="#2563eb" strokeWidth="1.5">
                <line x1={x} y1="16" x2={x} y2="38" />
                <polyline points={`${x - 3},33 ${x},38 ${x + 3},33`} fill="none" />
              </g>
            );
          })}
        {w > 0 && <line x1="40" y1="16" x2="380" y2="16" stroke="#2563eb" strokeWidth="1.5" />}
        {/* Midspan Point Load */}
        {P > 0 && (
          <g stroke="#dc2626" strokeWidth="2.5">
            <line x1="210" y1="6" x2="210" y2="38" />
            <polyline points="205,31 210,38 215,31" fill="none" />
          </g>
        )}
        <text x="210" y="72" textAnchor="middle" fontSize="10" fill="currentColor">
          L = {safeL} m · w = {w} kN/m · P = {P} kN
        </text>

        {/* SFD */}
        <line x1="40" y1="115" x2="380" y2="115" stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.4" />
        <polygon
          points="40,115 40,90 210,115 380,140 380,115"
          fill="#2563eb"
          fillOpacity="0.16"
          stroke="#2563eb"
          strokeWidth="1.8"
        />
        <text x="44" y="88" fontSize="10" fill="#2563eb" fontWeight="600">
          +{R.toFixed(1)} kN (SFD)
        </text>
        <text x="330" y="146" fontSize="10" fill="#2563eb">
          -{R.toFixed(1)} kN
        </text>

        {/* BMD */}
        <line x1="40" y1="195" x2="380" y2="195" stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.4" />
        <path
          d="M 40 195 Q 210 132 380 195 Z"
          fill="#15803d"
          fillOpacity="0.16"
          stroke="#15803d"
          strokeWidth="2"
        />
        <text x="210" y="158" textAnchor="middle" fontSize="10" fill="#15803d" fontWeight="600">
          Mmax = {Mmax.toFixed(1)} kN·m (BMD)
        </text>
      </svg>
    </div>
  );
}

export function MohrsCircleDiagram({ sx, sy, txy }: { sx: number; sy: number; txy: number }) {
  const avg = (sx + sy) / 2;
  const R = Math.hypot((sx - sy) / 2, txy);
  const cx = 180;
  const cy = 100;
  const radPx = 62;

  return (
    <div className="rounded-lg border p-4 drafting-grid bg-[var(--bg-surface)]">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
        Mohr&apos;s Circle Stress Visualization
      </div>
      <svg viewBox="0 0 360 200" className="w-full h-auto max-h-52">
        <line x1="20" y1={cy} x2="340" y2={cy} stroke="currentColor" strokeOpacity="0.35" />
        <line x1="180" y1="15" x2="180" y2="185" stroke="currentColor" strokeOpacity="0.35" />
        <circle cx={cx} cy={cy} r={radPx} fill="#2563eb" fillOpacity="0.1" stroke="#2563eb" strokeWidth="2" />
        <circle cx={cx + radPx} cy={cy} r="4" fill="#15803d" />
        <circle cx={cx - radPx} cy={cy} r="4" fill="#b91c1c" />
        <circle cx={cx} cy={cy - radPx} r="4" fill="#d97706" />
        <text x={cx + radPx + 6} y={cy - 6} fontSize="10" fill="#15803d" fontWeight="600">
          σ₁ = {(avg + R).toFixed(1)}
        </text>
        <text x={cx - radPx - 58} y={cy - 6} fontSize="10" fill="#b91c1c" fontWeight="600">
          σ₂ = {(avg - R).toFixed(1)}
        </text>
        <text x={cx + 6} y={cy - radPx - 6} fontSize="10" fill="#d97706" fontWeight="600">
          τmax = {R.toFixed(1)} MPa
        </text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="10" fill="currentColor">
          C = {avg.toFixed(1)} MPa
        </text>
      </svg>
    </div>
  );
}

export function SoilPhaseDiagram({ Gs, wPct, SPct }: { Gs: number; wPct: number; SPct: number }) {
  const S = Math.max(0.01, Math.min(1, SPct / 100));
  const w = Math.max(0, wPct / 100);
  const e = (w * Gs) / S;
  const totalV = 1 + e;
  const solidH = (1 / totalV) * 140;
  const waterH = ((S * e) / totalV) * 140;
  const airH = Math.max(0, 140 - solidH - waterH);

  return (
    <div className="rounded-lg border p-4 drafting-grid bg-[var(--bg-surface)]">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
        Soil Three-Phase Block Diagram (Vs = 1)
      </div>
      <svg viewBox="0 0 340 170" className="w-full h-auto max-h-48">
        <rect x="110" y="15" width="110" height={airH} fill="#e2e8f0" stroke="#64748b" />
        <rect x="110" y={15 + airH} width="110" height={waterH} fill="#3b82f6" fillOpacity="0.45" stroke="#1d4ed8" />
        <rect x="110" y={15 + airH + waterH} width="110" height={solidH} fill="#92400e" fillOpacity="0.45" stroke="#78350f" />

        <text x="165" y={15 + airH / 2 + 4} textAnchor="middle" fontSize="10" fill="#334155">
          {airH > 14 ? "Air (Wa = 0)" : ""}
        </text>
        <text x="165" y={15 + airH + waterH / 2 + 4} textAnchor="middle" fontSize="10" fill="#1e3a8a" fontWeight="600">
          {waterH > 14 ? `Water (Vw = ${(S * e).toFixed(2)})` : ""}
        </text>
        <text x="165" y={15 + airH + waterH + solidH / 2 + 4} textAnchor="middle" fontSize="10" fill="#451a03" fontWeight="600">
          Solids (Vs = 1.00)
        </text>
        <text x="16" y="88" fontSize="10" fill="currentColor">
          e = {e.toFixed(3)}
        </text>
        <text x="232" y="88" fontSize="10" fill="currentColor">
          S = {SPct}%
        </text>
      </svg>
    </div>
  );
}
