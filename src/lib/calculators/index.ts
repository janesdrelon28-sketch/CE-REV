/**
 * CELE MASTERY — Verified Civil Engineering Calculation Modules
 * All functions use SI base engineering units unless noted, validate inputs,
 * preserve full double precision internally, and return step-by-step derivations.
 */

export interface CalcStep {
  label: string;
  formula: string;
  value: string;
}

export interface CalcResult {
  outputs: { label: string; value: string; unit: string; highlight?: boolean }[];
  steps: CalcStep[];
  assumptions: string;
  warning?: string;
}

const G = 9.81; // m/s²
const GAMMA_W = 9.81; // kN/m³

function assertFinite(...vals: number[]) {
  for (const v of vals) {
    if (!Number.isFinite(v)) throw new Error("All inputs must be valid finite numbers.");
  }
}

function assertPositive(name: string, val: number) {
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`${name} must be greater than zero.`);
  }
}

// ============================================================
// 1. MATHEMATICS
// ============================================================

export function calcQuadratic(a: number, b: number, c: number): CalcResult {
  assertFinite(a, b, c);
  if (a === 0) throw new Error("Coefficient 'a' must be non-zero for a quadratic equation.");
  const disc = b * b - 4 * a * c;
  if (disc >= 0) {
    const r1 = (-b + Math.sqrt(disc)) / (2 * a);
    const r2 = (-b - Math.sqrt(disc)) / (2 * a);
    return {
      outputs: [
        { label: "Discriminant (Δ)", value: disc.toFixed(4), unit: "" },
        { label: "Root x₁", value: r1.toFixed(6), unit: "", highlight: true },
        { label: "Root x₂", value: r2.toFixed(6), unit: "", highlight: true },
      ],
      steps: [
        { label: "Discriminant", formula: "\\Delta = b^2 - 4ac", value: `${disc.toFixed(4)}` },
        { label: "Quadratic Formula", formula: "x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}", value: `x₁ = ${r1.toFixed(6)}, x₂ = ${r2.toFixed(6)}` },
      ],
      assumptions: "Real coefficients a, b, c with a ≠ 0.",
    };
  }
  const real = -b / (2 * a);
  const imag = Math.sqrt(-disc) / (2 * a);
  return {
    outputs: [
      { label: "Discriminant (Δ)", value: disc.toFixed(4), unit: "(Complex)" },
      { label: "Root x₁", value: `${real.toFixed(4)} + ${Math.abs(imag).toFixed(4)}i`, unit: "", highlight: true },
      { label: "Root x₂", value: `${real.toFixed(4)} - ${Math.abs(imag).toFixed(4)}i`, unit: "", highlight: true },
    ],
    steps: [
      { label: "Discriminant", formula: "\\Delta = b^2 - 4ac < 0", value: `${disc.toFixed(4)}` },
      { label: "Complex Conjugate Roots", formula: "x = \\frac{-b}{2a} \\pm \\frac{\\sqrt{|\\Delta|}}{2a}i", value: `${real.toFixed(4)} ± ${Math.abs(imag).toFixed(4)}i` },
    ],
    assumptions: "Negative discriminant yields complex conjugate roots.",
  };
}

export function calcMatrix3x3Det(m: number[][]): CalcResult {
  if (m.length !== 3 || m.some((r) => r.length !== 3)) {
    throw new Error("Matrix must be 3x3.");
  }
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  assertFinite(a, b, c, d, e, f, g, h, i);
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  const trace = a + e + i;
  return {
    outputs: [
      { label: "Determinant |A|", value: det.toFixed(4), unit: "", highlight: true },
      { label: "Trace tr(A)", value: trace.toFixed(4), unit: "" },
      { label: "Invertibility", value: Math.abs(det) > 1e-12 ? "Non-Singular (Invertible)" : "Singular", unit: "" },
    ],
    steps: [
      { label: "Cofactor Expansion (Row 1)", formula: "|A| = a(ei-fh) - b(di-fg) + c(dh-eg)", value: `${det.toFixed(4)}` },
    ],
    assumptions: "Exact 3×3 real matrix determinant via cofactor expansion.",
  };
}

export function calcEngEconomy(P: number, iPct: number, n: number): CalcResult {
  assertPositive("Principal P", P);
  assertPositive("Interest rate i", iPct);
  assertPositive("Periods n", n);
  const i = iPct / 100;
  const factor = Math.pow(1 + i, n);
  const F = P * factor;
  const A = P * ((i * factor) / (factor - 1));
  return {
    outputs: [
      { label: "Future Worth (F)", value: F.toFixed(2), unit: "PHP", highlight: true },
      { label: "Uniform Annual Payment (A)", value: A.toFixed(2), unit: "PHP/period", highlight: true },
      { label: "Total Interest Paid", value: (A * n - P).toFixed(2), unit: "PHP" },
    ],
    steps: [
      { label: "Compound Amount Factor (F/P)", formula: "(1+i)^n", value: factor.toFixed(6) },
      { label: "Capital Recovery Factor (A/P)", formula: "\\frac{i(1+i)^n}{(1+i)^n - 1}", value: ((i * factor) / (factor - 1)).toFixed(6) },
    ],
    assumptions: "End-of-period ordinary annuity with constant compound interest rate.",
  };
}

// ============================================================
// 2. SURVEYING
// ============================================================

export function calcHorizontalCurve(R: number, Ideg: number, staPI = 0): CalcResult {
  assertPositive("Radius R", R);
  if (!Number.isFinite(Ideg) || Ideg <= 0 || Ideg >= 180) {
    throw new Error("Intersection angle I must be between 0° and 180°.");
  }
  const halfRad = ((Ideg / 2) * Math.PI) / 180;
  const Irad = (Ideg * Math.PI) / 180;
  const T = R * Math.tan(halfRad);
  const L = R * Irad;
  const LC = 2 * R * Math.sin(halfRad);
  const E = R * (1 / Math.cos(halfRad) - 1);
  const M = R * (1 - Math.cos(halfRad));
  const Darc = 1145.9155902616465 / R; // 20-m metric arc basis
  const staPC = staPI - T;
  const staPT = staPC + L;
  return {
    outputs: [
      { label: "Tangent Distance (T)", value: T.toFixed(3), unit: "m", highlight: true },
      { label: "Length of Curve (L)", value: L.toFixed(3), unit: "m", highlight: true },
      { label: "Long Chord (LC)", value: LC.toFixed(3), unit: "m" },
      { label: "External Distance (E)", value: E.toFixed(3), unit: "m" },
      { label: "Middle Ordinate (M)", value: M.toFixed(3), unit: "m" },
      { label: "Degree of Curve (20m Arc)", value: Darc.toFixed(4), unit: "deg" },
      { label: "Sta. PC / Sta. PT", value: `${staPC.toFixed(2)} / ${staPT.toFixed(2)}`, unit: "m" },
    ],
    steps: [
      { label: "Tangent", formula: "T = R \\tan(I/2)", value: `${T.toFixed(3)} m` },
      { label: "Arc Length", formula: "L = R \\cdot I_{\\text{rad}}", value: `${L.toFixed(3)} m` },
      { label: "External & Middle Ordinate", formula: "E = R(\\sec(I/2)-1),\\; M = R(1-\\cos(I/2))", value: `E = ${E.toFixed(3)} m, M = ${M.toFixed(3)} m` },
    ],
    assumptions: "Simple circular horizontal curve; metric 20-meter arc basis for D.",
  };
}

export function calcDistanceBearing(n1: number, e1: number, n2: number, e2: number): CalcResult {
  assertFinite(n1, e1, n2, e2);
  const dN = n2 - n1;
  const dE = e2 - e1;
  const dist = Math.hypot(dN, dE);
  if (dist === 0) throw new Error("Points 1 and 2 are identical.");
  let azDeg = (Math.atan2(dE, dN) * 180) / Math.PI;
  if (azDeg < 0) azDeg += 360;
  const ns = dN >= 0 ? "N" : "S";
  const ew = dE >= 0 ? "E" : "W";
  const quadDeg = (Math.atan2(Math.abs(dE), Math.abs(dN)) * 180) / Math.PI;
  return {
    outputs: [
      { label: "Horizontal Distance", value: dist.toFixed(4), unit: "m", highlight: true },
      { label: "Azimuth from North", value: `${azDeg.toFixed(4)}°`, unit: "deg", highlight: true },
      { label: "Quadrant Bearing", value: `${ns} ${quadDeg.toFixed(4)}° ${ew}`, unit: "" },
      { label: "Latitude (ΔN) / Departure (ΔE)", value: `${dN.toFixed(3)} / ${dE.toFixed(3)}`, unit: "m" },
    ],
    steps: [
      { label: "Coordinate Differences", formula: "\\Delta N = N_2 - N_1,\\; \\Delta E = E_2 - E_1", value: `ΔN = ${dN.toFixed(3)} m, ΔE = ${dE.toFixed(3)} m` },
      { label: "Distance", formula: "D = \\sqrt{\\Delta N^2 + \\Delta E^2}", value: `${dist.toFixed(4)} m` },
    ],
    assumptions: "Plane Cartesian surveying coordinates (Northing, Easting).",
  };
}

export function calcEarthworkVolume(L: number, A1: number, Am: number, A2: number): CalcResult {
  assertPositive("Length L", L);
  assertFinite(A1, Am, A2);
  const V_end = (L / 2) * (A1 + A2);
  const V_prism = (L / 6) * (A1 + 4 * Am + A2);
  return {
    outputs: [
      { label: "Prismoidal Volume (Vp)", value: V_prism.toFixed(3), unit: "m³", highlight: true },
      { label: "Average End Area Volume (Ve)", value: V_end.toFixed(3), unit: "m³" },
      { label: "Prismoidal Correction (Ve - Vp)", value: (V_end - V_prism).toFixed(3), unit: "m³" },
    ],
    steps: [
      { label: "Average End Area", formula: "V_e = \\frac{L}{2}(A_1 + A_2)", value: `${V_end.toFixed(3)} m³` },
      { label: "Prismoidal Formula", formula: "V_p = \\frac{L}{6}(A_1 + 4A_m + A_2)", value: `${V_prism.toFixed(3)} m³` },
    ],
    assumptions: "Am must be computed from averaged linear cross-section dimensions, not (A1+A2)/2.",
  };
}

// ============================================================
// 3. STRUCTURAL ENGINEERING
// ============================================================

export function calcSimplySupportedBeam(
  L: number,
  w: number,
  P: number,
  E_GPa: number,
  I_mm4_e6: number
): CalcResult {
  assertPositive("Span L", L);
  assertFinite(w, P);
  assertPositive("E (GPa)", E_GPa);
  assertPositive("I (×10⁶ mm⁴)", I_mm4_e6);
  const EI = E_GPa * 1e6 * (I_mm4_e6 * 1e-6); // kN·m²
  const R = (w * L) / 2 + P / 2;
  const Mmax = (w * L * L) / 8 + (P * L) / 4;
  const delta_m = (5 * w * Math.pow(L, 4)) / (384 * EI) + (P * Math.pow(L, 3)) / (48 * EI);
  const delta_mm = delta_m * 1000;
  const limit360 = (L * 1000) / 360;
  return {
    outputs: [
      { label: "Support Reactions (RA = RB)", value: R.toFixed(3), unit: "kN", highlight: true },
      { label: "Maximum Shear (Vmax)", value: R.toFixed(3), unit: "kN" },
      { label: "Maximum Moment (Mmax)", value: Mmax.toFixed(3), unit: "kN·m", highlight: true },
      { label: "Midspan Deflection (δmax)", value: delta_mm.toFixed(3), unit: "mm", highlight: true },
      { label: "L/360 Serviceability Limit", value: `${limit360.toFixed(2)} mm (${delta_mm <= limit360 ? "PASS" : "EXCEEDS"})`, unit: "" },
    ],
    steps: [
      { label: "Flexural Rigidity EI", formula: "EI = E \\cdot I", value: `${EI.toFixed(2)} kN·m²` },
      { label: "Superposition Moment", formula: "M_{\\max} = \\frac{wL^2}{8} + \\frac{PL}{4}", value: `${Mmax.toFixed(3)} kN·m` },
      { label: "Superposition Deflection", formula: "\\delta_{\\max} = \\frac{5wL^4}{384EI} + \\frac{PL^3}{48EI}", value: `${delta_mm.toFixed(3)} mm` },
    ],
    assumptions: "Prismatic simply supported beam; UDL over full span + concentrated load P at midspan.",
  };
}

export function calcMohrsCircle(sx: number, sy: number, txy: number): CalcResult {
  assertFinite(sx, sy, txy);
  const avg = (sx + sy) / 2;
  const R = Math.hypot((sx - sy) / 2, txy);
  const s1 = avg + R;
  const s2 = avg - R;
  const thetaP = (0.5 * Math.atan2(2 * txy, sx - sy) * 180) / Math.PI;
  return {
    outputs: [
      { label: "Max Principal Stress (σ₁)", value: s1.toFixed(3), unit: "MPa", highlight: true },
      { label: "Min Principal Stress (σ₂)", value: s2.toFixed(3), unit: "MPa", highlight: true },
      { label: "Max In-Plane Shear (τmax)", value: R.toFixed(3), unit: "MPa", highlight: true },
      { label: "Average Normal Stress (σavg)", value: avg.toFixed(3), unit: "MPa" },
      { label: "Principal Plane Angle (θp)", value: `${thetaP.toFixed(2)}°`, unit: "deg" },
    ],
    steps: [
      { label: "Circle Center", formula: "\\sigma_{\\text{avg}} = \\frac{\\sigma_x + \\sigma_y}{2}", value: `${avg.toFixed(3)} MPa` },
      { label: "Circle Radius", formula: "R = \\sqrt{\\left(\\frac{\\sigma_x - \\sigma_y}{2}\\right)^2 + \\tau_{xy}^2}", value: `${R.toFixed(3)} MPa` },
    ],
    assumptions: "2D plane stress state (σz = 0); positive normal stress = tension.",
  };
}

export function calcEulerBuckling(E_GPa: number, I_mm4_e6: number, K: number, L_m: number): CalcResult {
  assertPositive("E", E_GPa);
  assertPositive("I", I_mm4_e6);
  assertPositive("K", K);
  assertPositive("Length L", L_m);
  const EI = E_GPa * 1e6 * (I_mm4_e6 * 1e-6); // kN·m²
  const Le = K * L_m;
  const Pcr = (Math.PI * Math.PI * EI) / (Le * Le);
  return {
    outputs: [
      { label: "Effective Length (KL)", value: Le.toFixed(3), unit: "m" },
      { label: "Euler Critical Load (Pcr)", value: Pcr.toFixed(2), unit: "kN", highlight: true },
    ],
    steps: [
      { label: "Euler Formula", formula: "P_{cr} = \\frac{\\pi^2 E I}{(K L)^2}", value: `${Pcr.toFixed(2)} kN` },
    ],
    assumptions: "Elastic buckling of ideal straight centrically loaded slender column.",
  };
}

export function calcRCBeamFlexure(
  b: number,
  d: number,
  As: number,
  fc: number,
  fy: number
): CalcResult {
  assertPositive("Width b", b);
  assertPositive("Effective depth d", d);
  assertPositive("Steel area As", As);
  assertPositive("f'c", fc);
  assertPositive("fy", fy);

  const beta1 = fc <= 28 ? 0.85 : Math.max(0.65, 0.85 - (0.05 * (fc - 28)) / 7);
  const a = (As * fy) / (0.85 * fc * b);
  const c = a / beta1;
  const et = 0.003 * ((d - c) / c);
  const ey = fy / 200000;
  let phi = 0.9;
  let zone = "Tension-Controlled (φ = 0.90)";
  if (et < 0.005 && et > 0.002) {
    phi = 0.65 + ((et - 0.002) * 0.25) / 0.003;
    zone = `Transition Zone (φ = ${phi.toFixed(3)})`;
  } else if (et <= 0.002) {
    phi = 0.65;
    zone = "Compression-Controlled (φ = 0.65)";
  }
  const Mn_kNm = (As * fy * (d - a / 2)) / 1e6;
  const phiMn = phi * Mn_kNm;
  const AsMin = Math.max((0.25 * Math.sqrt(fc)) / fy, 1.4 / fy) * b * d;

  return {
    outputs: [
      { label: "Stress Block Depth (a)", value: a.toFixed(2), unit: "mm" },
      { label: "Neutral Axis Depth (c)", value: c.toFixed(2), unit: "mm" },
      { label: "Net Tensile Strain (εt)", value: et.toFixed(5), unit: "mm/mm" },
      { label: "Section Classification", value: zone, unit: "" },
      { label: "Nominal Moment (Mn)", value: Mn_kNm.toFixed(2), unit: "kN·m" },
      { label: "Design Moment (φMn)", value: phiMn.toFixed(2), unit: "kN·m", highlight: true },
      { label: "NSCP As,min Check", value: `${AsMin.toFixed(1)} mm² (${As >= AsMin ? "OK" : "BELOW MIN"})`, unit: "" },
    ],
    steps: [
      { label: "β₁ Factor", formula: "\\beta_1", value: beta1.toFixed(3) },
      { label: "Equilibrium C = T", formula: "a = \\frac{A_s f_y}{0.85 f'_c b}", value: `${a.toFixed(2)} mm` },
      { label: "Design Capacity", formula: "\\phi M_n = \\phi A_s f_y (d - a/2)", value: `${phiMn.toFixed(2)} kN·m` },
    ],
    assumptions: "NSCP 2015 / ACI 318-14 singly reinforced rectangular beam; εcu = 0.003; Es = 200,000 MPa.",
    warning: et < ey ? "Warning: Tension steel has NOT yielded (εt < εy); exact strain-compatibility quadratic required." : undefined,
  };
}

// ============================================================
// 4. HYDRAULICS
// ============================================================

export function calcDarcyWeisbach(f: number, L: number, D: number, V: number): CalcResult {
  assertPositive("Friction factor f", f);
  assertPositive("Length L", L);
  assertPositive("Diameter D", D);
  assertPositive("Velocity V", V);
  const hf = f * (L / D) * ((V * V) / (2 * G));
  const A = (Math.PI * D * D) / 4;
  const Q = A * V;
  const Re = (V * D) / 1.004e-6; // water at 20°C
  return {
    outputs: [
      { label: "Friction Head Loss (hf)", value: hf.toFixed(4), unit: "m", highlight: true },
      { label: "Volumetric Discharge (Q)", value: Q.toFixed(5), unit: "m³/s", highlight: true },
      { label: "Reynolds Number (20°C water)", value: Re.toExponential(3), unit: Re < 2100 ? "(Laminar)" : "(Turbulent)" },
    ],
    steps: [
      { label: "Velocity Head", formula: "h_v = \\frac{V^2}{2g}", value: `${((V * V) / (2 * G)).toFixed(4)} m` },
      { label: "Darcy-Weisbach", formula: "h_f = f \\frac{L}{D} \\frac{V^2}{2g}", value: `${hf.toFixed(4)} m` },
    ],
    assumptions: "Full circular pipe, steady incompressible flow; kinematic viscosity ν = 1.004×10⁻⁶ m²/s.",
  };
}

export function calcManningChannel(b: number, d: number, z: number, n: number, S: number): CalcResult {
  assertPositive("Bottom width b", b);
  assertPositive("Flow depth d", d);
  if (!Number.isFinite(z) || z < 0) throw new Error("Side slope z (H:1V) must be >= 0 (use 0 for rectangular).");
  assertPositive("Manning's n", n);
  assertPositive("Bed slope S", S);
  const A = (b + z * d) * d;
  const P = b + 2 * d * Math.sqrt(1 + z * z);
  const R = A / P;
  const V = (1 / n) * Math.pow(R, 2 / 3) * Math.sqrt(S);
  const Q = A * V;
  const T = b + 2 * z * d;
  const Fr = V / Math.sqrt(G * (A / T));
  return {
    outputs: [
      { label: "Flow Area (A)", value: A.toFixed(3), unit: "m²" },
      { label: "Wetted Perimeter (P)", value: P.toFixed(3), unit: "m" },
      { label: "Hydraulic Radius (R)", value: R.toFixed(4), unit: "m" },
      { label: "Mean Velocity (V)", value: V.toFixed(3), unit: "m/s", highlight: true },
      { label: "Discharge (Q)", value: Q.toFixed(3), unit: "m³/s", highlight: true },
      { label: "Froude Number (Fr)", value: `${Fr.toFixed(3)} (${Fr < 1 ? "Subcritical" : Fr > 1 ? "Supercritical" : "Critical"})`, unit: "" },
    ],
    steps: [
      { label: "Geometry", formula: "A = (b+zd)d,\\; P = b + 2d\\sqrt{1+z^2}", value: `A = ${A.toFixed(3)} m², P = ${P.toFixed(3)} m` },
      { label: "Manning SI", formula: "Q = \\frac{1}{n} A R^{2/3} S^{1/2}", value: `${Q.toFixed(3)} m³/s` },
    ],
    assumptions: "Steady uniform open channel flow in SI units (z = 0 for rectangular section).",
  };
}

export function calcPumpPower(Q: number, H: number, efficiencyPct: number): CalcResult {
  assertPositive("Discharge Q", Q);
  assertPositive("Total Head H", H);
  if (efficiencyPct <= 0 || efficiencyPct > 100) throw new Error("Efficiency must be between 0% and 100%.");
  const Pout_kW = GAMMA_W * Q * H;
  const Pin_kW = Pout_kW / (efficiencyPct / 100);
  const Pin_hp = Pin_kW / 0.7457;
  return {
    outputs: [
      { label: "Water Power Output", value: Pout_kW.toFixed(3), unit: "kW" },
      { label: "Required Brake Power", value: Pin_kW.toFixed(3), unit: "kW", highlight: true },
      { label: "Required Horsepower", value: Pin_hp.toFixed(2), unit: "hp", highlight: true },
    ],
    steps: [
      { label: "Hydraulic Power", formula: "P_w = \\gamma Q H", value: `${Pout_kW.toFixed(3)} kW` },
      { label: "Input Power", formula: "P_{\\text{in}} = P_w / \\eta", value: `${Pin_kW.toFixed(3)} kW (${Pin_hp.toFixed(2)} hp)` },
    ],
    assumptions: "Water unit weight γ = 9.81 kN/m³; 1 hp = 0.7457 kW.",
  };
}

// ============================================================
// 5. GEOTECHNICAL ENGINEERING
// ============================================================

export function calcSoilPhase(Gs: number, wPct: number, SPct: number): CalcResult {
  assertPositive("Specific gravity Gs", Gs);
  if (wPct < 0) throw new Error("Moisture content w must be >= 0.");
  assertPositive("Degree of saturation S (%)", SPct);
  if (SPct > 100) throw new Error("Degree of saturation S cannot exceed 100%.");
  const w = wPct / 100;
  const S = SPct / 100;
  const e = (w * Gs) / S;
  const n = e / (1 + e);
  const gamma_d = (Gs * GAMMA_W) / (1 + e);
  const gamma_moist = gamma_d * (1 + w);
  const gamma_sat = ((Gs + e) * GAMMA_W) / (1 + e);
  const gamma_b = gamma_sat - GAMMA_W;
  return {
    outputs: [
      { label: "Void Ratio (e)", value: e.toFixed(4), unit: "", highlight: true },
      { label: "Porosity (n)", value: `${(n * 100).toFixed(2)}%`, unit: "" },
      { label: "Dry Unit Weight (γd)", value: gamma_d.toFixed(3), unit: "kN/m³", highlight: true },
      { label: "Moist Unit Weight (γ)", value: gamma_moist.toFixed(3), unit: "kN/m³", highlight: true },
      { label: "Saturated Unit Weight (γsat)", value: gamma_sat.toFixed(3), unit: "kN/m³" },
      { label: "Submerged Unit Weight (γ')", value: gamma_b.toFixed(3), unit: "kN/m³" },
    ],
    steps: [
      { label: "Void Ratio", formula: "e = \\frac{w G_s}{S}", value: e.toFixed(4) },
      { label: "Dry Unit Weight", formula: "\\gamma_d = \\frac{G_s \\gamma_w}{1+e}", value: `${gamma_d.toFixed(3)} kN/m³` },
    ],
    assumptions: "Three-phase soil model with γw = 9.81 kN/m³.",
  };
}

export function calcConsolidation(H0: number, e0: number, Cc: number, s0: number, ds: number): CalcResult {
  assertPositive("Clay thickness H0", H0);
  assertPositive("Initial void ratio e0", e0);
  assertPositive("Compression index Cc", Cc);
  assertPositive("Initial effective stress σ'0", s0);
  assertPositive("Stress increase Δσ'", ds);
  const Sc_m = ((Cc * H0) / (1 + e0)) * Math.log10((s0 + ds) / s0);
  return {
    outputs: [
      { label: "Primary Consolidation Settlement (Sc)", value: (Sc_m * 1000).toFixed(2), unit: "mm", highlight: true },
      { label: "Settlement in Meters", value: Sc_m.toFixed(4), unit: "m" },
    ],
    steps: [
      { label: "Normally Consolidated Formula", formula: "S_c = \\frac{C_c H_0}{1+e_0}\\log_{10}\\frac{\\sigma'_0 + \\Delta\\sigma'}{\\sigma'_0}", value: `${(Sc_m * 1000).toFixed(2)} mm` },
    ],
    assumptions: "1D primary consolidation of normally consolidated saturated clay.",
  };
}

export function calcRankineEarthPressure(phiDeg: number, gamma: number, H: number, c = 0): CalcResult {
  if (phiDeg < 0 || phiDeg >= 60) throw new Error("Friction angle φ' must be between 0° and 60°.");
  assertPositive("Unit weight γ", gamma);
  assertPositive("Wall height H", H);
  const phiRad = (phiDeg * Math.PI) / 180;
  const Ka = Math.pow(Math.tan(Math.PI / 4 - phiRad / 2), 2);
  const Kp = Math.pow(Math.tan(Math.PI / 4 + phiRad / 2), 2);
  const zc = c > 0 ? (2 * c) / (gamma * Math.sqrt(Ka)) : 0;
  const Pa_net =
    c === 0
      ? 0.5 * gamma * H * H * Ka
      : Math.max(0, 0.5 * (gamma * H * Ka - 2 * c * Math.sqrt(Ka)) * Math.max(0, H - zc));
  return {
    outputs: [
      { label: "Active Coefficient (Ka)", value: Ka.toFixed(4), unit: "", highlight: true },
      { label: "Passive Coefficient (Kp)", value: Kp.toFixed(4), unit: "" },
      { label: "Active Thrust (Pa, after tension crack)", value: Pa_net.toFixed(2), unit: "kN/m", highlight: true },
      { label: "Tension Crack Depth (zc)", value: zc.toFixed(3), unit: "m" },
    ],
    steps: [
      { label: "Rankine Coefficients", formula: "K_a = \\tan^2(45^\\circ - \\phi'/2),\\; K_p = \\tan^2(45^\\circ + \\phi'/2)", value: `Ka = ${Ka.toFixed(4)}, Kp = ${Kp.toFixed(4)}` },
      { label: "Total Active Thrust", formula: "P_a = \\frac{1}{2} \\gamma H^2 K_a \\text{ (for } c=0\\text{)}", value: `${Pa_net.toFixed(2)} kN/m` },
    ],
    assumptions: "Smooth vertical retaining wall with horizontal backfill (Rankine theory).",
  };
}

// ============================================================
// 6. TRANSPORTATION & CONSTRUCTION
// ============================================================

export function calcStoppingSightDistance(V: number, t: number, f: number, gradePct: number): CalcResult {
  assertPositive("Design speed V", V);
  assertPositive("Reaction time t", t);
  assertPositive("Friction factor f", f);
  const G_dec = gradePct / 100;
  if (f + G_dec <= 0.01) throw new Error("Net deceleration factor (f + G) must be positive.");
  const d1 = 0.278 * V * t;
  const d2 = (V * V) / (254 * (f + G_dec));
  const ssd = d1 + d2;
  return {
    outputs: [
      { label: "Perception-Reaction Distance", value: d1.toFixed(2), unit: "m" },
      { label: "Braking Distance", value: d2.toFixed(2), unit: "m" },
      { label: "Stopping Sight Distance (SSD)", value: ssd.toFixed(2), unit: "m", highlight: true },
    ],
    steps: [
      { label: "AASHTO Metric SSD", formula: "SSD = 0.278Vt + \\frac{V^2}{254(f + G)}", value: `${d1.toFixed(2)} + ${d2.toFixed(2)} = ${ssd.toFixed(2)} m` },
    ],
    assumptions: "Positive grade = uphill, negative grade = downhill; V in km/h.",
  };
}

export function calcConcreteQuantity(
  volumeM3: number,
  mixClass: "AA" | "A" | "B" | "C"
): CalcResult {
  assertPositive("Concrete Volume", volumeM3);
  // Fajardo / DPWH standard per cubic meter (40-kg cement bags)
  const table = {
    AA: { cement: 12.0, sand: 0.5, gravel: 1.0, ratio: "1 : 1.5 : 3" },
    A: { cement: 9.0, sand: 0.5, gravel: 1.0, ratio: "1 : 2 : 4" },
    B: { cement: 7.5, sand: 0.5, gravel: 1.0, ratio: "1 : 2.5 : 5" },
    C: { cement: 6.0, sand: 0.5, gravel: 1.0, ratio: "1 : 3 : 6" },
  };
  const spec = table[mixClass];
  return {
    outputs: [
      { label: `Mix Proportion (Class ${mixClass})`, value: spec.ratio, unit: "" },
      { label: "Cement (40 kg bags)", value: Math.ceil(volumeM3 * spec.cement).toString(), unit: "bags", highlight: true },
      { label: "Washed Sand", value: (volumeM3 * spec.sand).toFixed(2), unit: "m³", highlight: true },
      { label: "Crushed Gravel", value: (volumeM3 * spec.gravel).toFixed(2), unit: "m³", highlight: true },
    ],
    steps: [
      { label: "Cement Bags", formula: `\\lceil ${volumeM3} \\times ${spec.cement} \\rceil`, value: `${Math.ceil(volumeM3 * spec.cement)} bags` },
    ],
    assumptions: "Philippine DPWH / Max Fajardo 40-kg Portland cement bag multipliers.",
  };
}

// ============================================================
// 7. UNIT & DIMENSIONAL CONSISTENCY CHECKER
// ============================================================

export type UnitCategory = "length" | "force" | "pressure" | "moment" | "flow" | "density";

export const UNIT_FACTORS: Record<UnitCategory, Record<string, { label: string; toSI: number }>> = {
  length: {
    m: { label: "Meters (m)", toSI: 1 },
    mm: { label: "Millimeters (mm)", toSI: 1e-3 },
    cm: { label: "Centimeters (cm)", toSI: 1e-2 },
    km: { label: "Kilometers (km)", toSI: 1000 },
    ft: { label: "Feet (ft)", toSI: 0.3048 },
    in: { label: "Inches (in)", toSI: 0.0254 },
  },
  force: {
    N: { label: "Newtons (N)", toSI: 1 },
    kN: { label: "Kilonewtons (kN)", toSI: 1000 },
    MN: { label: "Meganewtons (MN)", toSI: 1e6 },
    lbf: { label: "Pounds-force (lbf)", toSI: 4.4482216 },
    kip: { label: "Kips (kip)", toSI: 4448.2216 },
    kgf: { label: "Kilogram-force (kgf)", toSI: 9.80665 },
  },
  pressure: {
    Pa: { label: "Pascals (Pa)", toSI: 1 },
    kPa: { label: "Kilopascals (kPa)", toSI: 1e3 },
    MPa: { label: "Megapascals (MPa = N/mm²)", toSI: 1e6 },
    GPa: { label: "Gigapascals (GPa)", toSI: 1e9 },
    psi: { label: "psi (lbf/in²)", toSI: 6894.7573 },
    ksi: { label: "ksi", toSI: 6894757.3 },
    bar: { label: "Bar", toSI: 1e5 },
  },
  moment: {
    "N·m": { label: "N·m", toSI: 1 },
    "kN·m": { label: "kN·m", toSI: 1000 },
    "N·mm": { label: "N·mm", toSI: 1e-3 },
    "kip·ft": { label: "kip·ft", toSI: 1355.8179 },
  },
  flow: {
    "m³/s": { label: "m³/s (cms)", toSI: 1 },
    "L/s": { label: "Liters/sec (L/s)", toSI: 1e-3 },
    "m³/hr": { label: "m³/hr", toSI: 1 / 3600 },
    cfs: { label: "ft³/s (cfs)", toSI: 0.028316847 },
    gpm: { label: "US gal/min (gpm)", toSI: 6.30902e-5 },
  },
  density: {
    "kN/m³": { label: "kN/m³", toSI: 1 },
    "N/m³": { label: "N/m³", toSI: 1e-3 },
    pcf: { label: "lbf/ft³ (pcf)", toSI: 0.15708746 },
  },
};

export function convertUnit(
  value: number,
  category: UnitCategory,
  fromUnit: string,
  toUnit: string
): number {
  assertFinite(value);
  const cat = UNIT_FACTORS[category];
  if (!cat[fromUnit] || !cat[toUnit]) {
    throw new Error(`Incompatible units: cannot convert ${fromUnit} to ${toUnit} in ${category}.`);
  }
  return (value * cat[fromUnit].toSI) / cat[toUnit].toSI;
}
