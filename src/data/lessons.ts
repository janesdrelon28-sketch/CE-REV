import { Lesson } from "@/types/cele";

export const CELE_LESSONS: Lesson[] = [
  {
    id: "lesson-beam-deflection",
    subjectId: "psad",
    topicId: "psad-determinate",
    examGroup: "PSAD",
    title: "Beam Deflection: Area-Moment vs. Conjugate Beam Methods",
    overview:
      "Master elastic beam slope and deflection computation using geometric methods (Area-Moment Theorems and Conjugate Beam) heavily tested in PRC CELE PSAD.",
    detailedExplanation: [
      "In Civil Engineering board exams, determining the slope (θ) and vertical deflection (δ) of statically determinate beams is both a standalone serviceability question and the foundation for indeterminate structural analysis.",
      "The Area-Moment Method uses the M/EI diagram directly: Theorem 1 gives the change in slope between two points A and B as the area of the M/EI diagram between them. Theorem 2 gives the tangential deviation of point B from the tangent drawn at point A as the first moment of the M/EI area between A and B taken about B.",
      "The Conjugate Beam Method converts a deflection problem into a simple statics problem: load a fictitious beam (conjugate beam) with the M/EI diagram of the real beam. The shear in the conjugate beam equals the real slope, and the bending moment in the conjugate beam equals the real deflection.",
    ],
    definitions: [
      { term: "Flexural Rigidity (EI)", definition: "Product of Young's modulus E and moment of inertia I, representing resistance to bending curvature." },
      { term: "Tangential Deviation (t_B/A)", definition: "Vertical distance of point B on the elastic curve measured from the tangent line drawn at point A." },
      { term: "Conjugate Beam", definition: "A fictitious beam of identical length whose supports are transformed so its shear = real slope and moment = real deflection." },
    ],
    fundamentalConcepts: [
      "Curvature is governed by the Euler-Bernoulli relation: d²y/dx² = M(x) / (EI).",
      "Support transformations for Conjugate Beam: Real Pin ↔ Conjugate Pin, Real Fixed ↔ Conjugate Free, Real Free ↔ Conjugate Fixed, Real Interior Support ↔ Conjugate Hinge.",
      "For symmetric loading on a simply supported beam, maximum deflection occurs at midspan where slope θ = 0.",
    ],
    importantPrinciples: [
      "Always verify unit consistency: if M is in kN·m, L in m, and EI in kN·m², then θ is in radians and δ is in meters.",
      "Draw the M/EI diagram by parts (cantilever parts) when multiple loads act simultaneously to simplify area and centroid lookup.",
    ],
    equations: [
      {
        name: "Area-Moment Theorem 1 (Slope Change)",
        latex: "\\theta_{B/A} = \\int_A^B \\frac{M(x)}{EI}\\,dx = \\text{Area}_{A\\to B}\\!\\left(\\frac{M}{EI}\\right)",
        units: "rad",
        breakdown: "Positive area indicates counterclockwise rotation from tangent at A to tangent at B.",
      },
      {
        name: "Area-Moment Theorem 2 (Tangential Deviation)",
        latex: "t_{B/A} = \\int_A^B x \\frac{M(x)}{EI}\\,dx = \\text{Area}_{A\\to B}\\!\\left(\\frac{M}{EI}\\right) \\cdot \\bar{x}_B",
        units: "m",
        breakdown: "Centroid distance x̄_B is ALWAYS measured from the point B where deviation is sought.",
      },
      {
        name: "Simply Supported Beam with UDL (Midspan Deflection)",
        latex: "\\delta_{\\max} = \\frac{5 w L^4}{384 E I}",
        units: "m",
        breakdown: "Derived by taking moment of half-parabola M/EI area about support A.",
      },
    ],
    assumptionsAndLimitations: [
      "Valid for small deflections and linear elastic homogeneous materials (Hooke's Law).",
      "Shear deformation is neglected (valid when span-to-depth ratio L/h ≥ 10).",
    ],
    engineeringApplications: [
      "Checking NSCP 2015 Table 424.2.2 immediate and long-term beam deflection limits (L/360, L/240).",
      "Solving statically indeterminate propped cantilevers and continuous beams via consistent deformation.",
    ],
    workedExamples: [
      {
        title: "Midspan Deflection of a Simply Supported Steel Beam under UDL",
        statement:
          "A 6 m simply supported beam carries a uniform load w = 12 kN/m over its entire span. Given E = 200 GPa and I = 100 × 10⁶ mm⁴, find the maximum deflection in mm.",
        given: ["L = 6 m", "w = 12 kN/m", "E = 200 GPa = 200 × 10⁶ kN/m²", "I = 100 × 10⁶ mm⁴ = 1.0 × 10⁻⁴ m⁴"],
        steps: [
          {
            label: "Compute Flexural Rigidity EI",
            equation: "EI = (200 \\times 10^6)(1.0 \\times 10^{-4}) = 20{,}000\\text{ kN}\\cdot\\text{m}^2",
            explanation: "Convert E and I to compatible kN and meter units first.",
          },
          {
            label: "Apply UDL Midspan Deflection Formula",
            equation: "\\delta_{\\max} = \\frac{5(12)(6^4)}{384(20{,}000)} = \\frac{77{,}760}{7{,}680{,}000} = 0.010125\\text{ m}",
            explanation: "Substitute directly into 5wL⁴/(384EI).",
          },
          {
            label: "Convert to Millimeters",
            equation: "\\delta_{\\max} = 0.010125 \\times 1000 = 10.13\\text{ mm}",
            explanation: "Compare against L/360 = 6000/360 = 16.67 mm (Safe).",
          },
        ],
        finalAnswer: "10.13",
        units: "mm",
        sourceRef: "Verified CELE PSAD Benchmark",
      },
    ],
    commonMistakes: [
      "Measuring centroid distance x̄ from point A instead of point B in Theorem 2 (t_B/A).",
      "Forgetting to convert mm⁴ to m⁴ (1 m⁴ = 10¹² mm⁴), causing a 10¹² scaling error.",
      "Confusing tangential deviation t_B/A with actual vertical deflection δ_B when tangent at A is not horizontal.",
    ],
    examTips: [
      "Memorize standard deflection coefficients (5/384, 1/48, 1/8, 1/3) — they save 3–5 minutes per PSAD problem.",
      "When EI changes along the span (stepped beam), draw the M/EI diagram explicitly rather than applying standard formulas.",
    ],
    relatedTopicIds: ["psad-strength", "psad-indeterminate"],
    linkedCalculatorIds: ["beam-simply-supported", "beam-cantilever"],
    provenance: "Verified CELE Reference",
    sourceRef: "PRC CELE PSAD Curriculum (Hibbeler / Kassimali)",
  },
  {
    id: "lesson-rc-flexure",
    subjectId: "psad",
    topicId: "psad-rc-design",
    examGroup: "PSAD",
    title: "Reinforced Concrete Beam Flexural Design (NSCP 2015 / ACI 318)",
    overview:
      "Complete Ultimate Strength Design (USD) workflow for singly reinforced rectangular concrete beams under NSCP 2015, including Whitney stress block, tension-controlled checks, and minimum steel.",
    detailedExplanation: [
      "Under NSCP 2015 Section 422 (aligned with ACI 318-14), concrete beams are designed for factored ultimate moments Mu using the equivalent rectangular Whitney stress block of uniform intensity 0.85 f'c and depth a = β1 c.",
      "Equilibrium of horizontal internal forces requires Compression C = Tension T, which yields 0.85 f'c a b = As fy (assuming tension steel yields). Once a is known, nominal moment capacity is Mn = As fy (d - a/2).",
      "To ensure ductile warning before failure, NSCP 2015 classifies sections by net tensile strain εt in the extreme tension steel: εt ≥ 0.005 is tension-controlled (φ = 0.90), while εt ≤ 0.002 is compression-controlled (φ = 0.65 for tied sections).",
    ],
    definitions: [
      { term: "Effective Depth (d)", definition: "Distance from extreme compression fiber to centroid of longitudinal tension reinforcement." },
      { term: "Whitney Stress Block Factor (β1)", definition: "0.85 for f'c ≤ 28 MPa; reduced by 0.05 per 7 MPa above 28 MPa, not less than 0.65." },
      { term: "Tension-Controlled Section", definition: "Section with net tensile strain εt ≥ 0.005 at nominal strength, allowing φ = 0.90." },
    ],
    fundamentalConcepts: [
      "Concrete crushes at εcu = 0.003.",
      "Steel yield strain εy = fy / Es where Es = 200,000 MPa.",
      "Minimum steel area As,min = max(0.25√f'c / fy, 1.4 / fy) · bw · d (SI, MPa).",
    ],
    importantPrinciples: [
      "Always verify steel actually yields (εs ≥ εy) before trusting T = As fy.",
      "Check φ using εt = 0.003(d - c)/c; if 0.002 < εt < 0.005, linearly interpolate φ = 0.65 + (εt - 0.002)(250/3).",
    ],
    equations: [
      {
        name: "Stress Block Depth",
        latex: "a = \\frac{A_s f_y}{0.85 f'_c b}, \\quad c = \\frac{a}{\\beta_1}",
        units: "mm",
        breakdown: "Derived from internal equilibrium C = T.",
      },
      {
        name: "Design Flexural Strength",
        latex: "\\phi M_n = \\phi A_s f_y \\left(d - \\frac{a}{2}\\right)",
        units: "N·mm (divide by 10⁶ for kN·m)",
        breakdown: "Must satisfy φMn ≥ Mu.",
      },
      {
        name: "Net Tensile Strain",
        latex: "\\varepsilon_t = 0.003 \\left(\\frac{d_t - c}{c}\\right)",
        units: "mm/mm",
        breakdown: "Controls strength reduction factor φ.",
      },
    ],
    assumptionsAndLimitations: [
      "Concrete tensile strength is neglected in flexural capacity calculations.",
      "Perfect bond exists between reinforcing steel and surrounding concrete.",
    ],
    engineeringApplications: [
      "Designing building girders, floor beams, and cantilevered balconies under NSCP 2015 load combinations (1.2D + 1.6L).",
    ],
    workedExamples: [
      {
        title: "Design Moment Capacity of a Singly Reinforced Beam",
        statement:
          "A rectangular RC beam has b = 300 mm, d = 500 mm, and 3-25mmØ tension bars (As = 1472.6 mm²). Given f'c = 28 MPa and fy = 415 MPa, determine φMn in kN·m.",
        given: ["b = 300 mm", "d = 500 mm", "As = 1472.6 mm²", "f'c = 28 MPa (β1 = 0.85)", "fy = 415 MPa"],
        steps: [
          {
            label: "Compute Stress Block Depth a and Neutral Axis c",
            equation: "a = \\frac{1472.6 \\times 415}{0.85 \\times 28 \\times 300} = 85.59\\text{ mm}, \\quad c = \\frac{85.59}{0.85} = 100.69\\text{ mm}",
            explanation: "Assumes tension steel yields.",
          },
          {
            label: "Check Tensile Strain εt and φ",
            equation: "\\varepsilon_t = 0.003\\left(\\frac{500 - 100.69}{100.69}\\right) = 0.0119 \\ge 0.005 \\implies \\phi = 0.90",
            explanation: "Steel yields (εt > εy = 0.002075) and section is tension-controlled.",
          },
          {
            label: "Compute Design Moment Capacity φMn",
            equation: "\\phi M_n = 0.90(1472.6)(415)\\left(500 - \\frac{85.59}{2}\\right) \\times 10^{-6} = 251.45\\text{ kN}\\cdot\\text{m}",
            explanation: "Convert N·mm to kN·m by multiplying by 10⁻⁶.",
          },
        ],
        finalAnswer: "251.45",
        units: "kN·m",
        sourceRef: "NSCP 2015 Chapter 4 Verification",
      },
    ],
    commonMistakes: [
      "Using β1 = 0.85 when f'c > 28 MPa (e.g., for f'c = 35 MPa, β1 = 0.80).",
      "Forgetting to check whether εt < 0.005 (transition zone) where φ is less than 0.90.",
    ],
    examTips: [
      "Always compute c/d first: if c/d ≤ 0.375, the section is automatically tension-controlled (φ = 0.90)!",
    ],
    relatedTopicIds: ["psad-determinate", "psad-strength"],
    linkedCalculatorIds: ["rc-beam-flexure"],
    provenance: "Verified CELE Reference",
    sourceRef: "NSCP 2015 / ACI 318-14",
  },
  {
    id: "lesson-soil-phase",
    subjectId: "hge",
    topicId: "hge-soil-phase",
    examGroup: "HGE",
    title: "Soil Phase Relationships & Weight-Volume Analysis",
    overview:
      "Master the three-phase soil diagram (solids, water, air) and derive every geotechnical index property cleanly without memorizing 30 separate formulas.",
    detailedExplanation: [
      "Every soil mass consists of solid mineral grains, water, and air voids. Drawing the phase diagram with Volume on the left (Vs, Vw, Va) and Weight on the right (Ws, Ww, Wa = 0) turns complex board exam problems into 3-line algebra.",
      "Setting Vs = 1 is the universal CELE shortcut: immediately Vv = e, total volume V = 1 + e, Ws = Gs·γw, and Ww = S·e·γw = w·Gs·γw. From this single unit-solid diagram, every unit weight formula falls out effortlessly.",
    ],
    definitions: [
      { term: "Void Ratio (e)", definition: "Ratio of volume of voids to volume of solids (Vv / Vs). Can exceed 1.0." },
      { term: "Porosity (n)", definition: "Ratio of volume of voids to total volume (Vv / V). Always between 0 and 1." },
      { term: "Degree of Saturation (S)", definition: "Ratio of volume of water to volume of voids (Vw / Vv), expressed as 0–100%." },
    ],
    fundamentalConcepts: [
      "Fundamental identity: S · e = w · Gs.",
      "Conversion between e and n: n = e / (1 + e) and e = n / (1 - n).",
      "Dry unit weight γd = γ / (1 + w) = Gs γw / (1 + e).",
    ],
    importantPrinciples: [
      "Always verify whether the given unit weight is moist (γ), dry (γd), saturated (γsat), or buoyant/submerged (γ' = γsat - γw).",
    ],
    equations: [
      {
        name: "Phase Identity",
        latex: "S e = w G_s",
        units: "dimensionless",
        breakdown: "Links saturation, void ratio, moisture content, and specific gravity.",
      },
      {
        name: "Moist & Saturated Unit Weight",
        latex: "\\gamma = \\frac{(G_s + S e)\\gamma_w}{1 + e}, \\quad \\gamma_{\\text{sat}} = \\frac{(G_s + e)\\gamma_w}{1 + e}",
        units: "kN/m³",
        breakdown: "Use γw = 9.81 kN/m³ in SI.",
      },
    ],
    assumptionsAndLimitations: [
      "Air weight is negligible (Wa = 0); water density is 1000 kg/m³ (γw = 9.81 kN/m³).",
    ],
    engineeringApplications: [
      "Borrow-pit earthwork volume conversions (in-situ bank volume vs. compacted embankment fill volume).",
      "Computing overburden effective stress for consolidation and bearing capacity.",
    ],
    workedExamples: [
      {
        title: "Moist Soil Index Properties",
        statement:
          "A moist soil sample has a moist unit weight γ = 19.2 kN/m³, moisture content w = 16%, and Gs = 2.68. Find the dry unit weight, void ratio, and degree of saturation.",
        given: ["γ = 19.2 kN/m³", "w = 0.16", "Gs = 2.68", "γw = 9.81 kN/m³"],
        steps: [
          {
            label: "Compute Dry Unit Weight γd",
            equation: "\\gamma_d = \\frac{19.2}{1 + 0.16} = 16.55\\text{ kN/m}^3",
            explanation: "Divide moist unit weight by (1 + w).",
          },
          {
            label: "Compute Void Ratio e",
            equation: "e = \\frac{G_s \\gamma_w}{\\gamma_d} - 1 = \\frac{2.68(9.81)}{16.55} - 1 = 0.588",
            explanation: "Rearrange γd = Gs γw / (1 + e).",
          },
          {
            label: "Compute Degree of Saturation S",
            equation: "S = \\frac{w G_s}{e} = \\frac{0.16(2.68)}{0.588} = 0.729 = 72.9\\%",
            explanation: "Apply Se = wGs.",
          },
        ],
        finalAnswer: "γd = 16.55 kN/m³, e = 0.588, S = 72.9%",
        units: "kN/m³, -, %",
        sourceRef: "Verified CELE HGE Benchmark",
      },
    ],
    commonMistakes: [
      "Plugging percentage values (like 16 instead of 0.16) directly into (1 + w).",
      "Confusing void ratio e (over Vs) with porosity n (over Vtotal).",
    ],
    examTips: [
      "In borrow-pit problems, total weight of solids Ws is conserved! Use V_borrow / (1 + e_borrow) = V_fill / (1 + e_fill).",
    ],
    relatedTopicIds: ["hge-seepage-stress", "hge-consolidation-shear"],
    linkedCalculatorIds: ["soil-phase"],
    provenance: "Verified CELE Reference",
    sourceRef: "Braja Das — Principles of Geotechnical Engineering",
  },
  {
    id: "lesson-open-channel",
    subjectId: "hge",
    topicId: "hge-open-channel",
    examGroup: "HGE",
    title: "Open Channel Hydraulics: Manning's Equation & Most Efficient Sections",
    overview:
      "Solve uniform open channel discharge, normal depth, and most hydraulically efficient rectangular/trapezoidal canal sections.",
    detailedExplanation: [
      "Open channel flow is driven by gravity rather than pressure, featuring a free water surface exposed to atmospheric pressure. Uniform flow occurs when the energy grade line, water surface, and channel bed are parallel (Sf = Sw = S0).",
      "Manning's equation relates discharge Q to cross-sectional area A, hydraulic radius R = A/P, bed slope S, and surface roughness n. For a fixed area A, maximum discharge occurs when wetted perimeter P is minimized — defining the Most Efficient Section.",
    ],
    definitions: [
      { term: "Hydraulic Radius (R)", definition: "Ratio of flow cross-sectional area A to wetted perimeter P (R = A/P)." },
      { term: "Most Efficient Section", definition: "Channel geometry that minimizes wetted perimeter P for a given area A, maximizing discharge." },
    ],
    fundamentalConcepts: [
      "Most efficient rectangular section: b = 2d, R = d/2.",
      "Most efficient trapezoidal section: half of a regular hexagon (side slope 60° from horizontal, R = d/2).",
    ],
    importantPrinciples: [
      "Verify whether the problem uses SI (constant = 1.0/n) or US Customary (constant = 1.486/n).",
    ],
    equations: [
      {
        name: "Manning's Equation (SI)",
        latex: "Q = \\frac{1}{n} A R^{2/3} S^{1/2}",
        units: "m³/s",
        breakdown: "V = (1/n) R^(2/3) S^(1/2) and Q = A·V.",
      },
    ],
    assumptionsAndLimitations: [
      "Steady, uniform, fully rough turbulent flow.",
    ],
    engineeringApplications: [
      "Irrigation canals, roadside drainage ditches, and storm sewer sizing.",
    ],
    workedExamples: [
      {
        title: "Discharge in a Rectangular Concrete Canal",
        statement:
          "A rectangular concrete canal (n = 0.015) has width b = 3.0 m, water depth d = 1.5 m, and bed slope S = 0.001. Compute the discharge Q.",
        given: ["b = 3.0 m", "d = 1.5 m", "n = 0.015", "S = 0.001"],
        steps: [
          { label: "Area & Wetted Perimeter", equation: "A = 3.0(1.5) = 4.5\\text{ m}^2, \\quad P = 3.0 + 2(1.5) = 6.0\\text{ m}", explanation: "Notice b = 2d (most efficient rectangle)." },
          { label: "Hydraulic Radius", equation: "R = \\frac{4.5}{6.0} = 0.75\\text{ m}", explanation: "Equals d/2 as expected." },
          { label: "Manning's Discharge", equation: "Q = \\frac{1}{0.015}(4.5)(0.75)^{2/3}(0.001)^{1/2} = 7.83\\text{ m}^3/\\text{s}", explanation: "Evaluate R^(2/3) = 0.8255 and S^(1/2) = 0.03162." },
        ],
        finalAnswer: "7.83",
        units: "m³/s",
        sourceRef: "Verified CELE Hydraulics Benchmark",
      },
    ],
    commonMistakes: [
      "Including the free water surface width in the wetted perimeter P.",
      "Forgetting to raise R to the 2/3 power (using 3/2 by mistake).",
    ],
    examTips: [
      "If a problem says 'most efficient rectangular or trapezoidal channel', immediately set R = d/2!",
    ],
    relatedTopicIds: ["hge-fluid-dynamics"],
    linkedCalculatorIds: ["manning-channel", "darcy-weisbach"],
    provenance: "Verified CELE Reference",
    sourceRef: "Open Channel Hydraulics (Chow / Gillesania)",
  },
  {
    id: "lesson-horizontal-curves",
    subjectId: "mstc",
    topicId: "mstc-route-curves",
    examGroup: "MSTC",
    title: "Simple Horizontal Curves & Highway Sight Distance",
    overview:
      "Compute simple curve geometry (T, L, E, M, LC, stationing) and connect route geometry to AASHTO stopping sight distance and superelevation.",
    detailedExplanation: [
      "Horizontal curves connect two intersecting highway tangents smoothly using a circular arc of radius R. The curve begins at the Point of Curvature (PC), deflects through central angle I around the Point of Intersection (PI), and ends at the Point of Tangency (PT).",
      "Crucial stationing rule in CELE: Stationing runs ALONG the curve, NOT through the tangents. Therefore, Sta. PC = Sta. PI - T, and Sta. PT = Sta. PC + L (NEVER Sta. PI + T!).",
    ],
    definitions: [
      { term: "Degree of Curve (D, Arc Basis)", definition: "Central angle subtended by a 20-meter arc (metric standard in the Philippines): R = 1145.916 / D." },
      { term: "Point of Curvature (PC)", definition: "Station where the alignment transitions from straight back tangent into the circular curve." },
    ],
    fundamentalConcepts: [
      "T = R tan(I/2)",
      "L = R · I (radians) = 20 · I / D",
      "Sta. PC = Sta. PI - T; Sta. PT = Sta. PC + L.",
    ],
    importantPrinciples: [
      "Always check whether degree of curve D is defined on the Arc Basis (highways, 20 m arc) or Chord Basis (railways, 20 m chord).",
    ],
    equations: [
      { name: "Tangent & Length of Curve", latex: "T = R \\tan\\frac{I}{2}, \\quad L = \\frac{\\pi R I}{180^\\circ}", units: "m", breakdown: "I in degrees for the second formula." },
      { name: "Long Chord", latex: "LC = 2 R \\sin\\frac{I}{2}", units: "m", breakdown: "Straight-line distance from PC to PT." },
    ],
    assumptionsAndLimitations: [
      "Constant radius circular curve without spiral transitions.",
    ],
    engineeringApplications: [
      "Highway centerline staking, DPWH road alignment plans, and horizontal sight clearance checks.",
    ],
    workedExamples: [
      {
        title: "Simple Curve Stationing & Elements",
        statement:
          "A simple horizontal curve has R = 300 m, intersection angle I = 36°, and Sta. PI = 10+450.00. Determine T, L, Sta. PC, and Sta. PT.",
        given: ["R = 300 m", "I = 36°", "Sta. PI = 10+450.00"],
        steps: [
          { label: "Tangent Distance T", equation: "T = 300 \\tan(18^\\circ) = 97.48\\text{ m}", explanation: "Use I/2 = 18°." },
          { label: "Length of Curve L", equation: "L = \\frac{\\pi(300)(36)}{180} = 188.50\\text{ m}", explanation: "Arc length from PC to PT." },
          { label: "Stationing", equation: "\\text{Sta. PC} = 10{+}450 - 97.48 = 10{+}352.52, \\quad \\text{Sta. PT} = 10{+}352.52 + 188.50 = 10{+}541.02", explanation: "Always add L to Sta. PC." },
        ],
        finalAnswer: "T = 97.48 m, L = 188.50 m, Sta. PC = 10+352.52, Sta. PT = 10+541.02",
        units: "m",
        sourceRef: "Verified CELE MSTC Benchmark",
      },
    ],
    commonMistakes: [
      "Computing Sta. PT as Sta. PI + T (WRONG — stationing follows the curved arc L, not the tangent!).",
    ],
    examTips: [
      "Remember 1145.916 / D = R for 20-m metric arc basis (since 20 × 180 / π = 1145.9156).",
    ],
    relatedTopicIds: ["mstc-transportation", "mstc-surveying-plane"],
    linkedCalculatorIds: ["horizontal-curve", "ssd-calculator"],
    provenance: "Verified CELE Reference",
    sourceRef: "Route Surveying (La Putt / DPWH DGCS)",
  },
];
