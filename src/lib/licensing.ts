import crypto from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

/**
 * CELE MASTERY — Server-Side Lifetime Licensing, Rate Limiting,
 * Signed HttpOnly Sessions, and Admin CMS Store.
 *
 * Security invariants:
 * 1. Access codes are stored ONLY as salted SHA-256 hashes (never plaintext).
 * 2. One-time payment -> permanent lifetime access (zero subscriptions/expiry).
 * 3. Activation endpoint is rate-limited per IP and returns generic failure messages
 *    to prevent code/account enumeration.
 * 4. Sessions are HMAC-SHA256 signed cookies verified with timingSafeEqual.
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

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // Unambiguous characters (no 0/O/1/I)
const STORE_PATH = path.resolve(process.cwd(), "data", "platform-store.json");

function getHashSecret() {
  return process.env.LICENSE_HASH_SECRET || "cele-mastery-dev-license-salt-change-in-prod";
}

function getSessionSecret() {
  return process.env.SESSION_SECRET || "cele-mastery-dev-session-secret-change-in-prod";
}

export function getAdminSecret() {
  return process.env.ADMIN_ACCESS_SECRET || "CELE-ADMIN-2026";
}

export function normalizeAccessCode(raw: string): string {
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

export function generateAccessCode(): string {
  const bytes = crypto.randomBytes(12);
  let chars = "";
  for (let i = 0; i < 12; i++) {
    chars += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `CELE-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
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
  deviceHash?: string;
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
  maxAttempts = 5,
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
        description: "Comprehensive structural analysis and reinforced concrete design reference sheet aligned with PRC CELE Day 1 coverage.",
        examGroup: "PSAD",
        folderName: "03. Structural Analysis & Design (35%)",
        filename: "PSAD_NSCP2015_Core_Reviewer.pdf",
        fileSizeBytes: 248000,
        updatedAt: new Date().toISOString(),
        published: true,
      },
      {
        id: "rev-hge-geotech",
        title: "HGE — Soil Phase Relationships & Hydraulics Formula Compendium",
        description: "Three-phase soil derivations, Rankine earth pressure, Terzaghi bearing capacity, Darcy-Weisbach, and Manning's open channel flow.",
        examGroup: "HGE",
        folderName: "02. Hydraulics & Geotechnical (30%)",
        filename: "HGE_Hydraulics_Geotech_Compendium.pdf",
        fileSizeBytes: 196000,
        updatedAt: new Date().toISOString(),
        published: true,
      },
      {
        id: "rev-mstc-surveying",
        title: "MSTC — Route Surveying, Horizontal Curves & Highway SSD Guide",
        description: "Metric 20m arc basis curves, stationing rules, earthwork prismoidal volume, and AASHTO stopping sight distance formulas.",
        examGroup: "MSTC",
        folderName: "01. Math, Surveying, Transpo & Const (35%)",
        filename: "MSTC_Route_Surveying_SSD_Guide.pdf",
        fileSizeBytes: 172000,
        updatedAt: new Date().toISOString(),
        published: true,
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
  const codeHash = hashAccessCode(params.code);
  const license = store.licenses.find((l) => l.codeHash === codeHash);

  // Generic response for non-existent or revoked codes to avoid enumeration
  if (!license || license.status === "revoked") {
    return {
      ok: false,
      code: license?.status === "revoked" ? "REVOKED" : "INVALID",
      message: "This access code is invalid or no longer active. Please verify your code or contact support.",
    };
  }

  const deviceHash = hashDeviceFingerprint(params.deviceFingerprint || "default-browser");
  const now = new Date().toISOString();

  if (license.status === "active") {
    // Only the bound account may re-authenticate with the same code on an allowed device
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
      deviceHash,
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
    deviceHash,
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

export function verifyActiveStudentSession(token: string | undefined | null) {
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== "student" || !payload.licenseId) return null;
  const store = loadPlatformStore();
  const lic = store.licenses.find((l) => l.id === payload.licenseId);
  if (!lic || lic.status !== "active") return null; // Enforces immediate revocation check
  return { payload, license: lic };
}
