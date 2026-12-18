import { Problem } from "@/types/cele";

export const CELE_PROBLEMS: Problem[] = [
  // ===================== PSAD =====================
  {
    id: "prob-psad-1",
    subjectId: "psad",
    topicId: "psad-determinate",
    examGroup: "PSAD",
    difficulty: "Intermediate",
    questionType: "Multiple Choice",
    statement:
      "A simply supported beam of span L = 8 m carries a uniformly distributed load of w = 15 kN/m over its entire length. What is the maximum bending moment in the beam?",
    given: ["Span L = 8 m", "UDL w = 15 kN/m"],
    required: "Maximum bending moment M_max (kN·m)",
    relevantFormulas: ["M_{\\max} = \\frac{w L^2}{8}"],
    options: [
      {
        id: "a",
        label: "A",
        text: "60 kN·m",
        eliminationReason: "This is the support reaction R = wL/2 = 60 kN, not the bending moment.",
        commonMisconception: "Confusing maximum shear (wL/2) with maximum bending moment (wL²/8).",
      },
      {
        id: "b",
        label: "B",
        text: "120 kN·m",
        eliminationReason: "Correct! M_max = wL²/8 = 15 × 64 / 8 = 120 kN·m.",
      },
      {
        id: "c",
        label: "C",
        text: "240 kN·m",
        eliminationReason: "This uses wL²/4 (formula for a concentrated midspan load PL/4 with P = wL), which overestimates by 2x.",
        commonMisconception: "Lumping UDL at midspan as a single point load when computing moment.",
      },
      {
        id: "d",
        label: "D",
        text: "480 kN·m",
        eliminationReason: "This is wL²/2, which is the fixed-end moment of a cantilever beam, not a simply supported beam.",
      },
    ],
    correctAnswer: "b",
    correctNumeric: 120,
    unit: "kN·m",
    tolerancePct: 1.0,
    hints: [
      "Compute the symmetrical support reactions first: R_A = R_B = wL / 2.",
      "Maximum moment occurs at midspan (where V = 0): M_max = R_A(L/2) - w(L/2)(L/4).",
    ],
    solutionSteps: [
      { step: 1, description: "Find symmetrical support reactions", equation: "R_A = R_B = \\frac{15 \\times 8}{2} = 60\\text{ kN}" },
      { step: 2, description: "Compute bending moment at midspan (x = 4 m)", equation: "M_{\\max} = \\frac{w L^2}{8} = \\frac{15(8^2)}{8} = 120\\text{ kN}\\cdot\\text{m}" },
    ],
    engineeringPrinciple: "Bending moment is maximized where shear force crosses zero (dM/dx = V = 0).",
    commonMistakes: ["Using wL²/2 (cantilever) instead of wL²/8 (simply supported)."],
    solutionComparisons: [
      {
        methodName: "Method of Sections (Equilibrium)",
        steps: ["Find R_A = wL/2 = 60 kN", "Cut at x = 4 m", "Take ΣM_cut = 0 → M = 60(4) - 15(4)(2) = 120 kN·m"],
        equations: ["M(x) = R_A x - \\frac{w x^2}{2}"],
        assumptions: "Static equilibrium of rigid body segment.",
        advantages: "Works for any loading combination or point along span.",
        limitations: "Slightly slower than shear-area method for simple symmetric loads.",
        estimatedMinutes: 1.5,
        finalAnswer: "120 kN·m",
      },
      {
        methodName: "Shear Diagram Area Method",
        steps: ["V_A = +60 kN, V_mid = 0", "Area of shear triangle = ½ × 4 × 60 = 120 kN·m"],
        equations: ["\\Delta M = \\int_0^{L/2} V(x)\\,dx = \\frac{1}{2}\\left(\\frac{L}{2}\\right)\\left(\\frac{wL}{2}\\right)"],
        assumptions: "No concentrated couple moments between support and midspan.",
        advantages: "Fastest CELE board exam shortcut (under 30 seconds).",
        limitations: "Requires accurate shear diagram first.",
        estimatedMinutes: 0.5,
        finalAnswer: "120 kN·m",
      },
    ],
    parametricTemplate: { kind: "beam_udl_moment" },
    provenance: "Verified CELE Reference",
    sourceRef: "PSAD Determinate Structures Benchmark",
  },
  {
    id: "prob-psad-2",
    subjectId: "psad",
    topicId: "psad-determinate",
    examGroup: "PSAD",
    difficulty: "Advanced",
    questionType: "Numerical",
    statement:
      "A 6 m simply supported steel beam carries a uniform load w = 12 kN/m. Given E = 200 GPa and I = 100 × 10⁶ mm⁴, compute the maximum vertical deflection in millimeters (mm).",
    given: ["L = 6 m", "w = 12 kN/m", "E = 200 GPa", "I = 100 × 10⁶ mm⁴"],
    required: "Maximum deflection δ_max in mm",
    relevantFormulas: ["\\delta_{\\max} = \\frac{5 w L^4}{384 E I}"],
    correctAnswer: "10.13",
    correctNumeric: 10.125,
    unit: "mm",
    tolerancePct: 1.5,
    hints: [
      "Convert EI into kN·m²: EI = (200×10⁶ kN/m²)(100×10⁻⁶ m⁴) = 20,000 kN·m².",
      "Apply δ = 5wL⁴/(384EI) and multiply meters by 1000 for mm.",
    ],
    solutionSteps: [
      { step: 1, description: "Compute flexural rigidity EI in kN·m²", equation: "EI = 200\\times 10^6 \\times 1.0\\times 10^{-4} = 20{,}000\\text{ kN}\\cdot\\text{m}^2" },
      { step: 2, description: "Calculate midspan deflection", equation: "\\delta = \\frac{5(12)(6^4)}{384(20{,}000)} = 0.010125\\text{ m} = 10.125\\text{ mm}" },
    ],
    engineeringPrinciple: "Elastic beam deflection is directly proportional to L⁴ and inversely proportional to flexural rigidity EI.",
    commonMistakes: ["Unit mismatch between mm⁴ and m⁴ (factor of 10¹²)."],
    solutionComparisons: [
      {
        methodName: "Area-Moment Method",
        steps: ["Draw parabolic M/EI diagram (peak = 54/EI)", "By symmetry θ_mid = 0, so δ_mid = t_A/mid", "Area of half-parabola = (2/3)(3)(54/EI) = 108/EI", "Centroid from A = (5/8)(3) = 1.875 m → t_A/mid = 202.5/EI = 10.125 mm"],
        equations: ["t_{A/\\text{mid}} = \\text{Area} \\cdot \\bar{x}_A = \\frac{202.5}{20000} = 10.125\\text{ mm}"],
        assumptions: "Horizontal tangent at midspan due to symmetry.",
        advantages: "No integration constants needed; geometric intuition.",
        limitations: "Requires remembering parabola centroid fraction (5/8 from vertex/zero? Careful: 5/8 from support A!).",
        estimatedMinutes: 3,
        finalAnswer: "10.125 mm",
      },
      {
        methodName: "Conjugate Beam Method",
        steps: ["Conjugate beam is also simply supported", "Load with parabolic M/EI diagram", "Conjugate reaction R*_A = half-parabola area = 108/EI", "Conjugate moment at midspan = R*_A(3) - (108/EI)(3/8 × 3) = 202.5/EI = 10.125 mm"],
        equations: ["M^*_{\\text{mid}} = \\frac{108}{EI}(3) - \\frac{108}{EI}(1.125) = \\frac{202.5}{EI} = 10.125\\text{ mm}"],
        assumptions: "Real pin supports transform to conjugate pin supports.",
        advantages: "Directly computes deflection at ANY point without locating zero-slope tangent.",
        limitations: "Requires transforming supports accurately for overhangs/fixed ends.",
        estimatedMinutes: 3,
        finalAnswer: "10.125 mm",
      },
    ],
    parametricTemplate: { kind: "beam_udl_deflection" },
    provenance: "Verified CELE Reference",
    sourceRef: "PSAD Beam Deflection Benchmark",
  },
  {
    id: "prob-psad-3",
    subjectId: "psad",
    topicId: "psad-rc-design",
    examGroup: "PSAD",
    difficulty: "Board Exam Level",
    questionType: "Multiple Choice",
    statement:
      "A singly reinforced rectangular concrete beam has b = 300 mm, d = 500 mm, As = 1500 mm², f'c = 28 MPa, and fy = 415 MPa. Under NSCP 2015, what is the design flexural strength φMn?",
    given: ["b = 300 mm", "d = 500 mm", "As = 1500 mm²", "f'c = 28 MPa", "fy = 415 MPa"],
    required: "Design flexural strength φMn (kN·m)",
    relevantFormulas: ["a = \\frac{A_s f_y}{0.85 f'_c b}", "\\phi M_n = \\phi A_s f_y (d - a/2)"],
    options: [
      { id: "a", label: "A", text: "227.26 kN·m", eliminationReason: "Uses φ = 0.80 instead of tension-controlled φ = 0.90." },
      { id: "b", label: "B", text: "255.67 kN·m", eliminationReason: "Correct! a = 87.18 mm, c = 102.56 mm, εt = 0.0116 ≥ 0.005 (φ = 0.90), φMn = 255.67 kN·m." },
      { id: "c", label: "C", text: "284.08 kN·m", eliminationReason: "This is the nominal moment Mn without multiplying by φ = 0.90.", commonMisconception: "Forgetting strength reduction factor φ." },
      { id: "d", label: "D", text: "311.25 kN·m", eliminationReason: "Forgets the lever arm reduction -a/2 (uses As·fy·d)." },
    ],
    correctAnswer: "b",
    correctNumeric: 255.67,
    unit: "kN·m",
    tolerancePct: 1.5,
    hints: ["Compute a = As·fy / (0.85·f'c·b).", "Verify εt ≥ 0.005 so φ = 0.90."],
    solutionSteps: [
      { step: 1, description: "Compute Whitney stress block depth a", equation: "a = \\frac{1500(415)}{0.85(28)(300)} = 87.18\\text{ mm}" },
      { step: 2, description: "Verify tension-controlled condition", equation: "c = \\frac{87.18}{0.85} = 102.56\\text{ mm}, \\quad \\varepsilon_t = 0.003\\frac{500-102.56}{102.56} = 0.0116 \\ge 0.005 \\implies \\phi = 0.90" },
      { step: 3, description: "Compute φMn", equation: "\\phi M_n = 0.90(1500)(415)(500 - 43.59)\\times 10^{-6} = 255.67\\text{ kN}\\cdot\\text{m}" },
    ],
    engineeringPrinciple: "Internal force couple C = T governs ultimate flexural strength in reinforced concrete under NSCP 2015.",
    commonMistakes: ["Reporting nominal strength Mn instead of design strength φMn."],
    parametricTemplate: { kind: "rc_beam_moment" },
    provenance: "Verified CELE Reference",
    sourceRef: "NSCP 2015 Section 422",
  },
  {
    id: "prob-psad-4",
    subjectId: "psad",
    topicId: "psad-strength",
    examGroup: "PSAD",
    difficulty: "Intermediate",
    questionType: "Numerical",
    statement:
      "A steel rod of cross-sectional area A = 500 mm² and length L = 2.5 m is subjected to an axial tensile load P = 100 kN. Taking E = 200 GPa, find the total elongation in mm.",
    given: ["A = 500 mm²", "L = 2500 mm", "P = 100,000 N", "E = 200,000 MPa"],
    required: "Elongation δ (mm)",
    relevantFormulas: ["\\delta = \\frac{P L}{A E}"],
    correctAnswer: "2.50",
    correctNumeric: 2.5,
    unit: "mm",
    tolerancePct: 1.5,
    hints: ["Keep all units in Newtons and millimeters (MPa = N/mm²)."],
    solutionSteps: [
      { step: 1, description: "Substitute into δ = PL / (AE)", equation: "\\delta = \\frac{100{,}000 \\times 2500}{500 \\times 200{,}000} = 2.50\\text{ mm}" },
    ],
    engineeringPrinciple: "Hooke's Law for uniaxial elastic deformation.",
    commonMistakes: ["Mixing kN with MPa without converting kN to N."],
    parametricTemplate: { kind: "axial_deformation" },
    provenance: "Verified CELE Reference",
    sourceRef: "Mechanics of Materials Benchmark",
  },
  {
    id: "prob-psad-5",
    subjectId: "psad",
    topicId: "psad-strength",
    examGroup: "PSAD",
    difficulty: "Intermediate",
    questionType: "Multiple Choice",
    statement:
      "At a point in a stressed structural plate, σx = 80 MPa, σy = 20 MPa, and τxy = 40 MPa. What is the maximum principal stress σ1?",
    given: ["σx = 80 MPa", "σy = 20 MPa", "τxy = 40 MPa"],
    required: "Maximum principal stress σ1 (MPa)",
    relevantFormulas: ["\\sigma_1 = \\frac{\\sigma_x + \\sigma_y}{2} + \\sqrt{\\left(\\frac{\\sigma_x - \\sigma_y}{2}\\right)^2 + \\tau_{xy}^2}"],
    options: [
      { id: "a", label: "A", text: "80 MPa", eliminationReason: "Ignores shear stress τxy contribution." },
      { id: "b", label: "B", text: "90 MPa", eliminationReason: "Uses arithmetic sum instead of Pythagorean radius." },
      { id: "c", label: "C", text: "100 MPa", eliminationReason: "Correct! σ_avg = 50 MPa, R = √(30² + 40²) = 50 MPa → σ1 = 100 MPa." },
      { id: "d", label: "D", text: "120 MPa", eliminationReason: "Adds σx + τxy directly without Mohr's Circle transformation." },
    ],
    correctAnswer: "c",
    correctNumeric: 100,
    unit: "MPa",
    tolerancePct: 1.0,
    hints: ["Center of Mohr's circle is (σx + σy)/2 = 50 MPa.", "Recognize the 3-4-5 right triangle (30, 40, 50)!"],
    solutionSteps: [
      { step: 1, description: "Find Mohr's Circle center and radius", equation: "\\sigma_{\\text{avg}} = \\frac{80+20}{2} = 50\\text{ MPa}, \\quad R = \\sqrt{30^2 + 40^2} = 50\\text{ MPa}" },
      { step: 2, description: "Compute σ1", equation: "\\sigma_1 = 50 + 50 = 100\\text{ MPa}" },
    ],
    engineeringPrinciple: "Principal planes carry zero shear stress and extreme normal stresses.",
    commonMistakes: ["Forgetting to divide (σx - σy) by 2 before squaring."],
    provenance: "Verified CELE Reference",
    sourceRef: "Hibbeler — Mohr's Circle Benchmark",
  },

  // ===================== HGE =====================
  {
    id: "prob-hge-1",
    subjectId: "hge",
    topicId: "hge-soil-phase",
    examGroup: "HGE",
    difficulty: "Basic",
    questionType: "Numerical",
    statement:
      "A soil sample has specific gravity Gs = 2.70, moisture content w = 20%, and degree of saturation S = 75%. Determine its void ratio e.",
    given: ["Gs = 2.70", "w = 0.20", "S = 0.75"],
    required: "Void ratio e (dimensionless)",
    relevantFormulas: ["S e = w G_s"],
    correctAnswer: "0.72",
    correctNumeric: 0.72,
    unit: "-",
    tolerancePct: 1.5,
    hints: ["Use the fundamental identity Se = wGs."],
    solutionSteps: [
      { step: 1, description: "Solve for e from Se = wGs", equation: "e = \\frac{w G_s}{S} = \\frac{0.20 \\times 2.70}{0.75} = 0.72" },
    ],
    engineeringPrinciple: "Conservation of volume-weight phase relationships in three-phase soils.",
    commonMistakes: ["Mixing percentage for w with decimal for S."],
    parametricTemplate: { kind: "soil_void_ratio" },
    provenance: "Verified CELE Reference",
    sourceRef: "Braja Das — Soil Phase Benchmark",
  },
  {
    id: "prob-hge-2",
    subjectId: "hge",
    topicId: "hge-fluid-dynamics",
    examGroup: "HGE",
    difficulty: "Intermediate",
    questionType: "Multiple Choice",
    statement:
      "Water flows through a 300 mm diameter pipe of length 500 m at mean velocity V = 2.0 m/s. If the Darcy friction factor f = 0.020, what is the friction head loss hf?",
    given: ["D = 0.30 m", "L = 500 m", "V = 2.0 m/s", "f = 0.020", "g = 9.81 m/s²"],
    required: "Friction head loss hf (m)",
    relevantFormulas: ["h_f = f \\frac{L}{D} \\frac{V^2}{2g}"],
    options: [
      { id: "a", label: "A", text: "3.40 m", eliminationReason: "Missed the V² term (used V instead of V²)." },
      { id: "b", label: "B", text: "6.80 m", eliminationReason: "Correct! hf = 0.020 × (500/0.30) × (4 / 19.62) = 6.80 m." },
      { id: "c", label: "C", text: "13.59 m", eliminationReason: "Divided by g instead of 2g." },
      { id: "d", label: "D", text: "0.68 m", eliminationReason: "Decimal error from using D = 3.0 m instead of 0.30 m." },
    ],
    correctAnswer: "b",
    correctNumeric: 6.796,
    unit: "m",
    tolerancePct: 1.5,
    hints: ["Convert D = 300 mm to 0.30 m first.", "Velocity head V²/(2g) = 4 / 19.62 = 0.2039 m."],
    solutionSteps: [
      { step: 1, description: "Compute velocity head", equation: "\\frac{V^2}{2g} = \\frac{2.0^2}{2(9.81)} = 0.2039\\text{ m}" },
      { step: 2, description: "Apply Darcy-Weisbach equation", equation: "h_f = 0.020\\left(\\frac{500}{0.30}\\right)(0.2039) = 6.80\\text{ m}" },
    ],
    engineeringPrinciple: "Pipe friction loss scales with L/D and kinetic energy head V²/(2g).",
    commonMistakes: ["Forgetting to convert diameter from mm to meters."],
    parametricTemplate: { kind: "darcy_headloss" },
    provenance: "Verified CELE Reference",
    sourceRef: "Hydraulics Pipe Flow Benchmark",
  },
  {
    id: "prob-hge-3",
    subjectId: "hge",
    topicId: "hge-open-channel",
    examGroup: "HGE",
    difficulty: "Intermediate",
    questionType: "Numerical",
    statement:
      "A rectangular concrete canal (n = 0.015) has width b = 3.0 m, flow depth d = 1.5 m, and bed slope S = 0.001. Compute the discharge Q in m³/s using Manning's equation.",
    given: ["b = 3.0 m", "d = 1.5 m", "n = 0.015", "S = 0.001"],
    required: "Discharge Q (m³/s)",
    relevantFormulas: ["Q = \\frac{1}{n} A R^{2/3} S^{1/2}"],
    correctAnswer: "7.83",
    correctNumeric: 7.831,
    unit: "m³/s",
    tolerancePct: 1.5,
    hints: ["A = b·d = 4.5 m², P = b + 2d = 6.0 m, R = A/P = 0.75 m."],
    solutionSteps: [
      { step: 1, description: "Area, wetted perimeter, hydraulic radius", equation: "A = 4.5\\text{ m}^2, \\quad P = 6.0\\text{ m}, \\quad R = 0.75\\text{ m}" },
      { step: 2, description: "Apply Manning's Equation (SI)", equation: "Q = \\frac{1}{0.015}(4.5)(0.75)^{2/3}(0.001)^{1/2} = 7.83\\text{ m}^3/\\text{s}" },
    ],
    engineeringPrinciple: "Gravity-driven uniform open channel flow governed by roughness n and hydraulic radius R.",
    commonMistakes: ["Including top water surface width in wetted perimeter P."],
    parametricTemplate: { kind: "manning_rect_channel" },
    provenance: "Verified CELE Reference",
    sourceRef: "Open Channel Hydraulics Benchmark",
  },
  {
    id: "prob-hge-4",
    subjectId: "hge",
    topicId: "hge-earth-bearing",
    examGroup: "HGE",
    difficulty: "Advanced",
    questionType: "Multiple Choice",
    statement:
      "A smooth vertical retaining wall supports a horizontal cohesionless sand backfill with φ' = 30°. What is the Rankine active earth pressure coefficient Ka?",
    given: ["φ' = 30°", "c' = 0"],
    required: "Rankine Ka",
    relevantFormulas: ["K_a = \\tan^2(45^\\circ - \\phi'/2)"],
    options: [
      { id: "a", label: "A", text: "0.333", eliminationReason: "Correct! Ka = tan²(45° - 15°) = tan²(30°) = 1/3 = 0.333." },
      { id: "b", label: "B", text: "0.500", eliminationReason: "This is K_0 = 1 - sin(30°) = 0.50 (at-rest coefficient), not active Ka.", commonMisconception: "Using Jaky's at-rest formula 1 - sin φ instead of Rankine active Ka." },
      { id: "c", label: "C", text: "0.577", eliminationReason: "Forgot to square tan(30°) = 0.577." },
      { id: "d", label: "D", text: "3.000", eliminationReason: "This is the PASSIVE coefficient Kp = tan²(60°) = 3.00, not active Ka." },
    ],
    correctAnswer: "a",
    correctNumeric: 0.3333,
    unit: "-",
    tolerancePct: 1.5,
    hints: ["Active state moves wall away from soil → smaller coefficient than K0."],
    solutionSteps: [
      { step: 1, description: "Compute Rankine Ka", equation: "K_a = \\tan^2\\left(45^\\circ - \\frac{30^\\circ}{2}\\right) = \\tan^2(30^\\circ) = \\frac{1}{3} \\approx 0.333" },
    ],
    engineeringPrinciple: "Active Rankine failure develops minimum lateral thrust as the retaining wall yields away from backfill.",
    commonMistakes: ["Confusing active Ka = (1 - sin φ)/(1 + sin φ) with at-rest K0 = 1 - sin φ."],
    provenance: "Verified CELE Reference",
    sourceRef: "Geotechnical Retaining Wall Benchmark",
  },
  {
    id: "prob-hge-5",
    subjectId: "hge",
    topicId: "hge-fluid-statics",
    examGroup: "HGE",
    difficulty: "Basic",
    questionType: "True or False",
    statement:
      "For any vertically submerged plane gate below a free water surface, the center of pressure ALWAYS lies below the centroid of the submerged area.",
    given: ["Vertical submerged plane surface", "Incompressible static fluid"],
    required: "True or False",
    relevantFormulas: ["y_{cp} = \\bar{y} + \\frac{I_g}{A \\bar{y}}"],
    options: [
      { id: "true", label: "True", text: "True — because Ig / (A ȳ) is always strictly positive for inclined/vertical surfaces.", eliminationReason: "Correct! Pressure increases linearly with depth, shifting the resultant force downward below the centroid." },
      { id: "false", label: "False", text: "False — the center of pressure coincides with the centroid.", eliminationReason: "Only true for a HORIZONTAL submerged surface where pressure is uniform." },
    ],
    correctAnswer: "true",
    hints: ["Check the sign of eccentricity e = Ig / (A ȳ)."],
    solutionSteps: [
      { step: 1, description: "Inspect eccentricity term", equation: "e = \\frac{I_g}{A \\bar{y}} > 0 \\implies y_{cp} > \\bar{y}" },
    ],
    engineeringPrinciple: "Hydrostatic pressure increases linearly with depth (p = γh), biasing resultant force below the geometric centroid.",
    commonMistakes: ["Assuming resultant hydrostatic force acts at mid-height of a submerged gate."],
    provenance: "Verified CELE Reference",
    sourceRef: "Fluid Statics Fundamental Theorem",
  },

  // ===================== MSTC =====================
  {
    id: "prob-mstc-1",
    subjectId: "mstc",
    topicId: "mstc-route-curves",
    examGroup: "MSTC",
    difficulty: "Intermediate",
    questionType: "Multiple Choice",
    statement:
      "A simple horizontal highway curve has radius R = 300 m and intersection angle I = 36°. What is the tangent distance T?",
    given: ["R = 300 m", "I = 36°"],
    required: "Tangent distance T (m)",
    relevantFormulas: ["T = R \\tan(I/2)"],
    options: [
      { id: "a", label: "A", text: "97.48 m", eliminationReason: "Correct! T = 300 × tan(18°) = 97.476 m." },
      { id: "b", label: "B", text: "188.50 m", eliminationReason: "This is the arc length L = R·I(rad), not the tangent distance T.", commonMisconception: "Computing curve length L instead of tangent T." },
      { id: "c", label: "C", text: "217.96 m", eliminationReason: "Used tan(36°) instead of tan(I/2) = tan(18°)." },
      { id: "d", label: "D", text: "185.41 m", eliminationReason: "This is the long chord LC = 2R sin(18°)." },
    ],
    correctAnswer: "a",
    correctNumeric: 97.476,
    unit: "m",
    tolerancePct: 1.5,
    hints: ["Always halve the central angle I before taking the tangent."],
    solutionSteps: [
      { step: 1, description: "Compute half-angle and tangent", equation: "T = 300 \\tan\\left(\\frac{36^\\circ}{2}\\right) = 300 \\tan(18^\\circ) = 97.48\\text{ m}" },
    ],
    engineeringPrinciple: "Right triangle geometry formed by curve center O, PC, and PI.",
    commonMistakes: ["Forgetting to divide I by 2."],
    parametricTemplate: { kind: "horizontal_curve_tangent" },
    provenance: "Verified CELE Reference",
    sourceRef: "PRC CELE Route Surveying Benchmark",
  },
  {
    id: "prob-mstc-2",
    subjectId: "mstc",
    topicId: "mstc-transportation",
    examGroup: "MSTC",
    difficulty: "Intermediate",
    questionType: "Numerical",
    statement:
      "A vehicle travels at 80 km/h on a downhill grade of 3% (G = -0.03). Using perception-reaction time t = 2.5 s and longitudinal friction factor f = 0.35, compute the AASHTO Stopping Sight Distance (SSD) in meters.",
    given: ["V = 80 km/h", "t = 2.5 s", "f = 0.35", "G = -0.03"],
    required: "Stopping Sight Distance SSD (m)",
    relevantFormulas: ["SSD = 0.278 V t + \\frac{V^2}{254(f + G)}"],
    correctAnswer: "134.34",
    correctNumeric: 134.34,
    unit: "m",
    tolerancePct: 1.5,
    hints: ["Downhill grade reduces net braking deceleration: f + G = 0.35 - 0.03 = 0.32."],
    solutionSteps: [
      { step: 1, description: "Perception-reaction distance", equation: "d_1 = 0.278(80)(2.5) = 55.60\\text{ m}" },
      { step: 2, description: "Braking distance on -3% grade", equation: "d_2 = \\frac{80^2}{254(0.35 - 0.03)} = \\frac{6400}{81.28} = 78.74\\text{ m}" },
      { step: 3, description: "Total SSD", equation: "SSD = 55.60 + 78.74 = 134.34\\text{ m}" },
    ],
    engineeringPrinciple: "Total stopping distance equals reaction travel plus kinematic braking distance adjusted for grade.",
    commonMistakes: ["Adding +0.03 instead of subtracting 0.03 on a downhill grade."],
    parametricTemplate: { kind: "ssd_aashto" },
    provenance: "Verified CELE Reference",
    sourceRef: "AASHTO / DPWH Highway Geometric Design",
  },
  {
    id: "prob-mstc-3",
    subjectId: "mstc",
    topicId: "mstc-prob-stats-econ",
    examGroup: "MSTC",
    difficulty: "Basic",
    questionType: "Formula Identification",
    statement:
      "Which formula gives the uniform end-of-year payment A required to amortize a present loan P at interest rate i over n years?",
    given: ["Present value P", "Interest rate i", "Periods n"],
    required: "Capital Recovery Formula",
    relevantFormulas: ["A = P\\frac{i(1+i)^n}{(1+i)^n - 1}"],
    options: [
      { id: "a", label: "A", text: "A = P [ i(1+i)^n / ((1+i)^n - 1) ]", eliminationReason: "Correct! This is the Capital Recovery Factor (A/P, i, n)." },
      { id: "b", label: "B", text: "A = P [ i / ((1+i)^n - 1) ]", eliminationReason: "This is the Sinking Fund Factor (A/F, i, n), which uses Future Value F, not P." },
      { id: "c", label: "C", text: "A = P (1 + i)^n", eliminationReason: "This is the Single Payment Compound Amount Factor (F/P)." },
      { id: "d", label: "D", text: "A = P / n", eliminationReason: "Ignores the time value of money (compound interest)." },
    ],
    correctAnswer: "a",
    hints: ["Capital Recovery converts Present P into Annuity A."],
    solutionSteps: [
      { step: 1, description: "Recall Capital Recovery Factor", equation: "(A/P, i, n) = \\frac{i(1+i)^n}{(1+i)^n - 1}" },
    ],
    engineeringPrinciple: "Time value of money equivalence between a lump-sum principal and uniform periodic payments.",
    commonMistakes: ["Mixing up Sinking Fund (A/F) with Capital Recovery (A/P)."],
    provenance: "Verified CELE Reference",
    sourceRef: "Engineering Economy Standard",
  },
  {
    id: "prob-mstc-4",
    subjectId: "mstc",
    topicId: "mstc-construction-mgmt",
    examGroup: "MSTC",
    difficulty: "Basic",
    questionType: "Numerical",
    statement:
      "Using the standard empirical steel bar weight formula W = (d² / 162.2) × L, compute the total weight in kg of 10 pieces of 16 mm diameter reinforcing steel bars, each 6.0 m long.",
    given: ["d = 16 mm", "L = 6.0 m per bar", "Quantity = 10 bars"],
    required: "Total rebar weight (kg)",
    relevantFormulas: ["W = \\frac{d^2}{162.2} L"],
    correctAnswer: "94.70",
    correctNumeric: 94.698,
    unit: "kg",
    tolerancePct: 1.5,
    hints: ["Weight per meter of 16mm bar = 256 / 162.2 = 1.578 kg/m.", "Total length = 10 × 6 = 60 m."],
    solutionSteps: [
      { step: 1, description: "Unit weight per meter", equation: "w = \\frac{16^2}{162.2} = 1.5783\\text{ kg/m}" },
      { step: 2, description: "Total weight for 60 m", equation: "W = 1.5783 \\times 60 = 94.70\\text{ kg}" },
    ],
    engineeringPrinciple: "Derived from steel density ρ = 7850 kg/m³ × circular cross-sectional area πd²/4.",
    commonMistakes: ["Forgetting to multiply by the number of bars (10)."],
    provenance: "Verified CELE Reference",
    sourceRef: "Quantity Surveying / Fajardo Construction Estimate",
  },
];

/**
 * Random Problem Generator: produces mathematically verified parametric variations
 * of supported CELE problems without altering engineering assumptions.
 */
export function generateParametricProblem(base: Problem): Problem {
  const tpl = base.parametricTemplate;
  if (!tpl) return base;

  const randInt = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;
  const uid = `${base.id}-var-${Date.now().toString(36).slice(-4)}`;

  switch (tpl.kind) {
    case "beam_udl_moment": {
      const L = randInt(5, 12);
      const w = randInt(8, 30);
      const ans = Number(((w * L * L) / 8).toFixed(2));
      return {
        ...base,
        id: uid,
        questionType: "Numerical",
        options: undefined,
        statement: `A simply supported beam of span L = ${L} m carries a uniformly distributed load of w = ${w} kN/m over its entire length. Compute the maximum bending moment (kN·m).`,
        given: [`L = ${L} m`, `w = ${w} kN/m`],
        correctAnswer: String(ans),
        correctNumeric: ans,
        solutionSteps: [
          { step: 1, description: "Support reactions", equation: `R_A = R_B = \\frac{${w}(${L})}{2} = ${((w * L) / 2).toFixed(2)}\\text{ kN}` },
          { step: 2, description: "Maximum bending moment", equation: `M_{\\max} = \\frac{${w}(${L}^2)}{8} = ${ans}\\text{ kN}\\cdot\\text{m}` },
        ],
      };
    }
    case "soil_void_ratio": {
      const Gs = Number((2.6 + Math.random() * 0.15).toFixed(2));
      const wPct = randInt(14, 28);
      const sPct = randInt(60, 95);
      const e = Number((((wPct / 100) * Gs) / (sPct / 100)).toFixed(3));
      return {
        ...base,
        id: uid,
        statement: `A soil sample has specific gravity Gs = ${Gs}, moisture content w = ${wPct}%, and degree of saturation S = ${sPct}%. Determine its void ratio e.`,
        given: [`Gs = ${Gs}`, `w = ${(wPct / 100).toFixed(2)}`, `S = ${(sPct / 100).toFixed(2)}`],
        correctAnswer: String(e),
        correctNumeric: e,
        solutionSteps: [
          { step: 1, description: "Apply Se = wGs", equation: `e = \\frac{${(wPct / 100).toFixed(2)} \\times ${Gs}}{${(sPct / 100).toFixed(2)}} = ${e}` },
        ],
      };
    }
    case "horizontal_curve_tangent": {
      const R = randInt(15, 45) * 10;
      const I = randInt(20, 60);
      const T = Number((R * Math.tan(((I / 2) * Math.PI) / 180)).toFixed(2));
      return {
        ...base,
        id: uid,
        questionType: "Numerical",
        options: undefined,
        statement: `A simple horizontal highway curve has radius R = ${R} m and intersection angle I = ${I}°. Compute the tangent distance T in meters.`,
        given: [`R = ${R} m`, `I = ${I}°`],
        correctAnswer: String(T),
        correctNumeric: T,
        solutionSteps: [
          { step: 1, description: "Compute tangent T", equation: `T = ${R}\\tan(${I / 2}^\\circ) = ${T}\\text{ m}` },
        ],
      };
    }
    case "ssd_aashto": {
      const V = randInt(6, 11) * 10;
      const f = 0.35;
      const G = -0.02 * randInt(1, 3);
      const ssd = Number((0.278 * V * 2.5 + (V * V) / (254 * (f + G))).toFixed(2));
      return {
        ...base,
        id: uid,
        statement: `A vehicle travels at ${V} km/h on a downhill grade of ${Math.abs(G * 100).toFixed(0)}% (G = ${G}). Using t = 2.5 s and f = 0.35, compute the AASHTO Stopping Sight Distance (m).`,
        given: [`V = ${V} km/h`, `t = 2.5 s`, `f = 0.35`, `G = ${G}`],
        correctAnswer: String(ssd),
        correctNumeric: ssd,
        solutionSteps: [
          { step: 1, description: "Apply AASHTO SSD equation", equation: `SSD = 0.278(${V})(2.5) + \\frac{${V}^2}{254(0.35 ${G})} = ${ssd}\\text{ m}` },
        ],
      };
    }
    case "axial_deformation": {
      const P = randInt(60, 220);
      const L = randInt(2, 5);
      const A = randInt(4, 10) * 100;
      const delta = Number(((P * 1000 * L * 1000) / (A * 200000)).toFixed(2));
      return {
        ...base,
        id: uid,
        statement: `A steel rod of area A = ${A} mm² and length L = ${L} m carries an axial load P = ${P} kN. With E = 200 GPa, find the elongation in mm.`,
        given: [`A = ${A} mm²`, `L = ${L * 1000} mm`, `P = ${P * 1000} N`, `E = 200,000 MPa`],
        correctAnswer: String(delta),
        correctNumeric: delta,
        solutionSteps: [
          { step: 1, description: "Apply δ = PL/(AE)", equation: `\\delta = \\frac{${P * 1000} \\times ${L * 1000}}{${A} \\times 200000} = ${delta}\\text{ mm}` },
        ],
      };
    }
    default:
      return base;
  }
}
