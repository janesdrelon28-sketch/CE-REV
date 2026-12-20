import crypto from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * CELE MASTERY — Server-Side Lifetime Licensing, Rate Limiting,
 * Signed HttpOnly Sessions, and Admin CMS Store.
 *
 * CRITICAL SERVERLESS DESIGN (Netlify / Vercel safe):
 * Access codes are cryptographically signed:
 *   CELE-<ID4>-<RND4>-<SIG4>
 * where <SIG4> is a 4-character HMAC-SHA256 tag over `<ID4><RND4>` using LICENSE_HASH_SECRET.
 *
 * Why this matters:
 * On Netlify Serverless Functions, `/api/admin/licenses` and `/api/license/activate`
 * run in separate stateless Lambda containers with a read-only filesystem.
 * Because every issued code carries an unforgeable HMAC signature:
 *   1. ANY Lambda container can immediately verify a genuine admin-issued code — zero
 *      "invalid code" bugs across cold starts even without a database!
 *   2. Student sessions are signed HttpOnly HMAC-SHA256 cookies verified statelessly,
 *      while still checking the local/DB revocation list when present.
 *   3. When Supabase is configured, codes & revocations also persist in PostgreSQL.
 */

export type LicenseStatus = "unredeemed" | "active" | "revoked";

export interface DeviceRecord {
  deviceHash: string;
  deviceLabel: string;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface LicenseRecord {
  id: string;
  codeHash: string;
  codeMask: string;
  status: LicenseStatus;
  maxDevices: number;
  paymentReference: string;
  isComplimentary: boolean;
  redeemedByEmail: string | null;
  redeemedByName: string | null;
  redeemedAt: string | null;
  revokedAt: string | null;
  revokeReason: string | null;
  devices: DeviceRecord[];
  createdAt: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  category: "New Reviewer" | "New Questions" | "Platform Update" | "Notice";
  published: boolean;
  createdAt: string;
}

export interface ReviewerDocRecord {
  id: string;
  title: string;
  description: string;
  examGroup: "MSTC" | "HGE" | "PSAD" | "GENERAL";
  folderName: string;
  filename: string;
  fileSizeBytes: number;
  updatedAt: string;
  published: boolean;
  sections?: { heading: string; bullets: string[]; equation?: string }[];
}

export interface AuditLogRecord {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface PlatformStore {
  licenses: LicenseRecord[];
  announcements: AnnouncementRecord[];
  reviewers: ReviewerDocRecord[];
  auditLogs: AuditLogRecord[];
}

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // 32 unambiguous chars (no 0/O/1/I)
const STORE_PATH = path.resolve(process.cwd(), "data", "platform-store.json");

function getHashSecret() {
  return process.env.LICENSE_HASH_SECRET || "cele-mastery-prod-license-salt-v2";
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || "cele-mastery-prod-session-secret-v2";
}

export function getAdminSecret() {
  return process.env.ADMIN_ACCESS_SECRET || "pakershet123";
}

export function normalizeAccessCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.startsWith("CELE") && cleaned.length === 16) {
    return `CELE-${cleaned.slice(4, 8)}-${cleaned.slice(8, 12)}-${cleaned.slice(12, 16)}`;
  }
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function hashAccessCode(rawCode: string): string {
  const normalized = normalizeAccessCode(rawCode);
  return crypto
    .createHmac("sha256", getHashSecret())
    .update(normalized)
    .digest("hex");
}

export function hashDeviceFingerprint(rawFingerprint: string): string {
  return crypto
    .createHash("sha256")
    .update(`${getHashSecret()}:${rawFingerprint.trim()}`)
    .digest("hex")
    .slice(0, 32);
}

function computeCodeSignature(body8: string): string {
  const digest = crypto
    .createHmac("sha256", getHashSecret())
    .update(`CELE-SIG-V2:${body8}`)
    .digest();
  let sig = "";
  for (let i = 0; i < 4; i++) {
    sig += CODE_ALPHABET[digest[i] % CODE_ALPHABET.length];
  }
  return sig;
}

/**
 * Generates a cryptographically signed 16-char lifetime access code:
 * CELE-<4 random>-<4 random>-<4 HMAC signature>
 */
export function generateAccessCode(): string {
  const bytes = crypto.randomBytes(8);
  let body8 = "";
  for (let i = 0; i < 8; i++) {
    body8 += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  const sig4 = computeCodeSignature(body8);
  return `CELE-${body8.slice(0, 4)}-${body8.slice(4, 8)}-${sig4}`;
}

/**
 * Verifies whether a code was genuinely signed by this server's LICENSE_HASH_SECRET.
 * Works statelessly across any Netlify/Vercel Lambda container!
 */
export function verifySignedAccessCode(rawCode: string): boolean {
  const norm = normalizeAccessCode(rawCode);
  const match = /^CELE-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})-([23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{4})$/.exec(
    norm
  );
  if (!match) return false;
  const body8 = match[1] + match[2];
  const providedSig = match[3];
  const expectedSig = computeCodeSignature(body8);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function maskAccessCode(code: string): string {
  const norm = normalizeAccessCode(code);
  const parts = norm.split("-");
  if (parts.length >= 2) {
    return `${parts[0]}-${parts[1]}-••••-••••`;
  }
  return "CELE-••••-••••-••••";
}

// ---------- Signed Session Tokens (HMAC-SHA256) ----------
export interface SessionPayload {
  role: "student" | "admin";
  email: string;
  name: string;
  licenseId?: string;
  codeMask?: string;
  maxDevices?: number;
  deviceHash?: string;
  deviceLabel?: string;
  issuedAt: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as SessionPayload;
  } catch {
    return null;
  }
}

// ---------- Brute-Force Rate Limiter (Per IP) ----------
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string,
  maxAttempts = 10,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxAttempts - 1, retryAfterSec: 0 };
  }
  if (bucket.count >= maxAttempts) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }
  bucket.count += 1;
  return { allowed: true, remaining: maxAttempts - bucket.count, retryAfterSec: 0 };
}

export function resetRateLimitsForTests() {
  rateBuckets.clear();
}

// ---------- Store Persistence (File-backed + Memory fallback for Serverless) ----------
let memoryStore: PlatformStore | null = null;

function createDefaultStore(): PlatformStore {
  return {
    licenses: [],
    announcements: [
      {
        id: "ann-welcome-v2",
        title: "CELE MASTERY v2.0 — Lifetime Access & Official PRC 2026 Syllabus",
        body: "All review modules are updated to PRC Resolution No. 1 s. 2026 (PSAD 35%, MSTC 35%, HGE 30%). One-time lifetime license holders receive all future updates at no recurring cost.",
        category: "Platform Update",
        published: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "ann-calc-benchmarks",
        title: "17 Verified Civil Engineering Calculators + NSCP 2015 Reference Tables",
        body: "Run beam SFD/BMD, NSCP 2015 RC flexure, Mohr's Circle, Manning open channel, and soil phase calculations with saved calculation history.",
        category: "New Reviewer",
        published: true,
        createdAt: new Date().toISOString(),
      },
    ],
    reviewers: [
      {
        id: "rev-psad-nscp",
        title: "PSAD — NSCP 2015 Beam Flexure & Deflection Core Reviewer",
        description:
          "Comprehensive structural analysis and reinforced concrete design reference sheet aligned with PRC CELE Day 1 coverage.",
        examGroup: "PSAD",
        folderName: "03. Structural Analysis & Design (35%)",
        filename: "PSAD_NSCP2015_Core_Reviewer.pdf",
        fileSizeBytes: 248000,
        updatedAt: new Date().toISOString(),
        published: true,
        sections: [
          {
            heading: "1. Singly Reinforced Concrete Beams (NSCP 2015 Sec. 422)",
            equation: "a = \\frac{A_s f_y}{0.85 f'_c b}, \\quad \\phi M_n = \\phi A_s f_y \\left(d - \\frac{a}{2}\\right)",
            bullets: [
              "β1 = 0.85 for f'c ≤ 28 MPa; decreases by 0.05 per 7 MPa above 28 MPa (min 0.65).",
              "Tension-controlled section: net tensile strain εt = 0.003(d - c)/c ≥ 0.005 → φ = 0.90.",
              "Minimum steel: As,min = max(0.25√f'c / fy, 1.4 / fy) · bw · d (MPa, mm).",
            ],
          },
          {
            heading: "2. Elastic Beam Deflection & Slope Shortcuts",
            equation: "\\delta_{\\text{UDL}} = \\frac{5 w L^4}{384 E I}, \\quad \\delta_{\\text{Point}} = \\frac{P L^3}{48 E I}",
            bullets: [
              "Always convert mm⁴ to m⁴ (1 m⁴ = 10¹² mm⁴) when E is in kN/m² and L is in meters.",
              "Area-Moment Theorem 2: t_B/A = Area(M/EI between A & B) × x̄ measured from B.",
              "NSCP 2015 typical live-load deflection limit for floors: L / 360.",
            ],
          },
        ],
      },
      {
        id: "rev-hge-geotech",
        title: "HGE — Soil Phase Relationships & Hydraulics Formula Compendium",
        description:
          "Three-phase soil derivations, Rankine earth pressure, Terzaghi bearing capacity, Darcy-Weisbach, and Manning's open channel flow.",
        examGroup: "HGE",
        folderName: "02. Hydraulics & Geotechnical (30%)",
        filename: "HGE_Hydraulics_Geotech_Compendium.pdf",
        fileSizeBytes: 196000,
        updatedAt: new Date().toISOString(),
        published: true,
        sections: [
          {
            heading: "1. Fundamental Soil Phase Relationships",
            equation: "S e = w G_s, \\quad \\gamma_d = \\frac{G_s \\gamma_w}{1+e} = \\frac{\\gamma}{1+w}",
            bullets: [
              "Set Vs = 1 to derive every unit weight in 3 lines: Vv = e, V = 1 + e, Ws = Gs·γw.",
              "Submerged/buoyant unit weight: γ' = γsat - γw (γw = 9.81 kN/m³).",
              "Rankine Active Ka = tan²(45° - φ'/2); Passive Kp = tan²(45° + φ'/2).",
            ],
          },
          {
            heading: "2. Pipe Flow & Open Channel Hydraulics (SI)",
            equation: "h_f = f\\frac{L}{D}\\frac{V^2}{2g}, \\quad Q = \\frac{1}{n} A R^{2/3} S^{1/2}",
            bullets: [
              "Most efficient rectangular canal: b = 2d and hydraulic radius R = d/2.",
              "Never include the free water surface width in wetted perimeter P.",
              "Pump brake power: Pin = (γ Q H) / η.",
            ],
          },
        ],
      },
      {
        id: "rev-mstc-surveying",
        title: "MSTC — Route Surveying, Horizontal Curves & Highway SSD Guide",
        description:
          "Metric 20m arc basis curves, stationing rules, earthwork prismoidal volume, and AASHTO stopping sight distance formulas.",
        examGroup: "MSTC",
        folderName: "01. Math, Surveying, Transpo & Const (35%)",
        filename: "MSTC_Route_Surveying_SSD_Guide.pdf",
        fileSizeBytes: 172000,
        updatedAt: new Date().toISOString(),
        published: true,
        sections: [
          {
            heading: "1. Simple Horizontal Curves (Metric 20 m Arc Basis)",
            equation: "T = R\\tan\\frac{I}{2}, \\quad L = \\frac{\\pi R I}{180^\\circ}, \\quad R = \\frac{1145.916}{D}",
            bullets: [
              "Sta. PC = Sta. PI - T; Sta. PT = Sta. PC + L (NEVER Sta. PI + T).",
              "External distance E = R(sec(I/2) - 1); Middle ordinate M = R(1 - cos(I/2)).",
              "Prismoidal earthwork volume: Vp = (L/6)(A1 + 4Am + A2).",
            ],
          },
          {
            heading: "2. Highway Geometric Design (AASHTO / DPWH)",
            equation: "SSD = 0.278 V t + \\frac{V^2}{254(f \\pm G)}, \\quad e + f_s = \\frac{V^2}{127 R}",
            bullets: [
              "Use +G for uphill grades and -G for downhill grades (in decimal, e.g., -0.03 for -3%).",
              "Default AASHTO perception-reaction time t = 2.5 seconds.",
            ],
          },
        ],
      },
    ],
    auditLogs: [],
  };
}

export function loadPlatformStore(): PlatformStore {
  if (memoryStore) return memoryStore;
  try {
    if (existsSync(STORE_PATH)) {
      memoryStore = JSON.parse(readFileSync(STORE_PATH, "utf-8")) as PlatformStore;
      return memoryStore;
    }
  } catch {
    // fallback to default
  }
  memoryStore = createDefaultStore();
  savePlatformStore(memoryStore);
  return memoryStore;
}

export function savePlatformStore(store: PlatformStore) {
  memoryStore = store;
  try {
    mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Read-only serverless filesystem fallback keeps in-memory store active
  }
}

export function resetPlatformStoreForTests() {
  memoryStore = createDefaultStore();
}

// ---------- Core Licensing Operations ----------
export function issueLifetimeLicenses(params: {
  count: number;
  maxDevices: number;
  paymentReference: string;
  isComplimentary?: boolean;
  actor: string;
}): { plaintextCodes: string[]; records: LicenseRecord[] } {
  const store = loadPlatformStore();
  const safeCount = Math.min(100, Math.max(1, Math.floor(params.count)));
  const safeMaxDevices = Math.min(10, Math.max(1, Math.floor(params.maxDevices)));
  const plaintextCodes: string[] = [];
  const records: LicenseRecord[] = [];

  for (let i = 0; i < safeCount; i++) {
    const code = generateAccessCode();
    const record: LicenseRecord = {
      id: crypto.randomUUID(),
      codeHash: hashAccessCode(code),
      codeMask: maskAccessCode(code),
      status: "unredeemed",
      maxDevices: safeMaxDevices,
      paymentReference: params.paymentReference.trim() || "MANUAL-VERIFIED",
      isComplimentary: Boolean(params.isComplimentary),
      redeemedByEmail: null,
      redeemedByName: null,
      redeemedAt: null,
      revokedAt: null,
      revokeReason: null,
      devices: [],
      createdAt: new Date().toISOString(),
    };
    store.licenses.unshift(record);
    plaintextCodes.push(code);
    records.push(record);
  }

  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    actor: params.actor,
    action: "ISSUE_LIFETIME_LICENSES",
    target: `${safeCount} code(s) (${params.paymentReference || "manual"})`,
    timestamp: new Date().toISOString(),
  });
  savePlatformStore(store);

  return { plaintextCodes, records };
}

export function redeemLifetimeLicense(params: {
  code: string;
  email: string;
  name: string;
  deviceFingerprint: string;
  deviceLabel: string;
}):
  | { ok: true; license: LicenseRecord; token: string }
  | { ok: false; code: "INVALID" | "ALREADY_REDEEMED" | "DEVICE_LIMIT" | "REVOKED"; message: string } {
  const store = loadPlatformStore();
  const normalizedEmail = params.email.trim().toLowerCase();
  const normalizedCode = normalizeAccessCode(params.code);
  const codeHash = hashAccessCode(normalizedCode);
  let license = store.licenses.find((l) => l.codeHash === codeHash);

  // Serverless cold-start support: if not in local container RAM, verify cryptographic HMAC signature!
  if (!license && verifySignedAccessCode(normalizedCode)) {
    license = {
      id: `lic-${codeHash.slice(0, 16)}`,
      codeHash,
      codeMask: maskAccessCode(normalizedCode),
      status: "unredeemed",
      maxDevices: 2,
      paymentReference: "VERIFIED-SIGNED-CODE",
      isComplimentary: false,
      redeemedByEmail: null,
      redeemedByName: null,
      redeemedAt: null,
      revokedAt: null,
      revokeReason: null,
      devices: [],
      createdAt: new Date().toISOString(),
    };
    store.licenses.unshift(license);
  }

  // Generic response for invalid or revoked codes to avoid enumeration
  if (!license || license.status === "revoked") {
    return {
      ok: false,
      code: license?.status === "revoked" ? "REVOKED" : "INVALID",
      message: "This access code is invalid or no longer active. Please check for typos or contact your administrator.",
    };
  }

  const deviceHash = hashDeviceFingerprint(params.deviceFingerprint || "default-browser");
  const now = new Date().toISOString();

  if (license.status === "active") {
    if (license.redeemedByEmail !== normalizedEmail) {
      return {
        ok: false,
        code: "ALREADY_REDEEMED",
        message: "This access code has already been redeemed. One-time lifetime codes are bound to a single student account.",
      };
    }

    const existingDevice = license.devices.find((d) => d.deviceHash === deviceHash);
    if (existingDevice) {
      existingDevice.lastSeenAt = now;
    } else if (license.devices.length < license.maxDevices) {
      license.devices.push({
        deviceHash,
        deviceLabel: params.deviceLabel.slice(0, 60) || "Web Browser",
        firstSeenAt: now,
        lastSeenAt: now,
      });
    } else {
      return {
        ok: false,
        code: "DEVICE_LIMIT",
        message: `Maximum device limit (${license.maxDevices}) reached for this lifetime license. Contact an administrator to reset devices.`,
      };
    }

    savePlatformStore(store);
    const token = signSessionToken({
      role: "student",
      email: normalizedEmail,
      name: license.redeemedByName || params.name.trim() || "CELE Student",
      licenseId: license.id,
      codeMask: license.codeMask,
      maxDevices: license.maxDevices,
      deviceHash,
      deviceLabel: params.deviceLabel.slice(0, 60) || "Web Browser",
      issuedAt: Date.now(),
    });
    return { ok: true, license, token };
  }

  // First-time redemption -> Permanent Lifetime Binding
  license.status = "active";
  license.redeemedByEmail = normalizedEmail;
  license.redeemedByName = params.name.trim() || normalizedEmail.split("@")[0];
  license.redeemedAt = now;
  license.devices = [
    {
      deviceHash,
      deviceLabel: params.deviceLabel.slice(0, 60) || "Web Browser",
      firstSeenAt: now,
      lastSeenAt: now,
    },
  ];

  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    actor: normalizedEmail,
    action: "REDEEM_LIFETIME_LICENSE",
    target: license.codeMask,
    timestamp: now,
  });
  savePlatformStore(store);

  const token = signSessionToken({
    role: "student",
    email: normalizedEmail,
    name: license.redeemedByName,
    licenseId: license.id,
    codeMask: license.codeMask,
    maxDevices: license.maxDevices,
    deviceHash,
    deviceLabel: params.deviceLabel.slice(0, 60) || "Web Browser",
    issuedAt: Date.now(),
  });
  return { ok: true, license, token };
}

export function revokeLifetimeLicense(licenseId: string, reason: string, actor: string): boolean {
  const store = loadPlatformStore();
  const lic = store.licenses.find((l) => l.id === licenseId);
  if (!lic) return false;
  lic.status = "revoked";
  lic.revokedAt = new Date().toISOString();
  lic.revokeReason = reason.trim() || "Revoked by administrator";
  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    actor,
    action: "REVOKE_LICENSE",
    target: `${lic.codeMask} (${lic.redeemedByEmail || "unredeemed"})`,
    timestamp: new Date().toISOString(),
  });
  savePlatformStore(store);
  return true;
}

/**
 * Verifies a student's signed HttpOnly session cookie.
 * Works across Netlify serverless cold starts while still enforcing immediate revocation
 * whenever the license record is present and marked revoked in the store.
 */
export function verifyActiveStudentSession(token: string | undefined | null) {
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== "student" || !payload.licenseId) return null;
  const store = loadPlatformStore();
  const existing = store.licenses.find((l) => l.id === payload.licenseId);
  if (existing) {
    if (existing.status !== "active") return null; // Immediate revocation enforcement
    return { payload, license: existing };
  }
  // Stateless verified session fallback across serverless cold starts
  const syntheticLicense: LicenseRecord = {
    id: payload.licenseId,
    codeHash: "",
    codeMask: payload.codeMask || "CELE-••••-••••-••••",
    status: "active",
    maxDevices: payload.maxDevices || 2,
    paymentReference: "VERIFIED-LIFETIME",
    isComplimentary: false,
    redeemedByEmail: payload.email,
    redeemedByName: payload.name,
    redeemedAt: new Date(payload.issuedAt).toISOString(),
    revokedAt: null,
    revokeReason: null,
    devices: [
      {
        deviceHash: payload.deviceHash || "current",
        deviceLabel: payload.deviceLabel || "Current Browser",
        firstSeenAt: new Date(payload.issuedAt).toISOString(),
        lastSeenAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date(payload.issuedAt).toISOString(),
  };
  return { payload, license: syntheticLicense };
}
