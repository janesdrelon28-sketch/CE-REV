import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  generateAccessCode,
  hashAccessCode,
  issueLifetimeLicenses,
  redeemLifetimeLicense,
  resetPlatformStoreForTests,
  resetRateLimitsForTests,
  revokeLifetimeLicense,
  signSessionToken,
  verifyActiveStudentSession,
  verifySessionToken,
} from "./licensing";

describe("CELE MASTERY — Lifetime Licensing & Security Suite", () => {
  beforeEach(() => {
    resetPlatformStoreForTests();
    resetRateLimitsForTests();
  });

  it("generates unique cryptographically random access codes and stores only hashes", () => {
    const { plaintextCodes, records } = issueLifetimeLicenses({
      count: 5,
      maxDevices: 2,
      paymentReference: "GCASH-REF-1001",
      actor: "admin",
    });

    expect(plaintextCodes).toHaveLength(5);
    expect(new Set(plaintextCodes).size).toBe(5);
    for (let i = 0; i < 5; i++) {
      expect(plaintextCodes[i]).toMatch(/^CELE-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
      expect(records[i].codeHash).toBe(hashAccessCode(plaintextCodes[i]));
      expect(JSON.stringify(records[i])).not.toContain(plaintextCodes[i]);
    }
  });

  it("binds one-time lifetime code to student account, enforces device limits, and blocks other accounts", () => {
    const { plaintextCodes } = issueLifetimeLicenses({
      count: 1,
      maxDevices: 2,
      paymentReference: "PAYMAYA-2026",
      actor: "admin",
    });
    const code = plaintextCodes[0];

    // First redemption on Device 1
    const r1 = redeemLifetimeLicense({
      code,
      email: "student@example.com",
      name: "Juan Dela Cruz",
      deviceFingerprint: "device-laptop-1",
      deviceLabel: "Windows Chrome",
    });
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;

    // Another student tries to reuse the same code -> rejected
    const rOther = redeemLifetimeLicense({
      code,
      email: "intruder@example.com",
      name: "Intruder",
      deviceFingerprint: "device-other",
      deviceLabel: "Safari",
    });
    expect(rOther.ok).toBe(false);
    if (!rOther.ok) expect(rOther.code).toBe("ALREADY_REDEEMED");

    // Same student activates Device 2 -> allowed
    const r2 = redeemLifetimeLicense({
      code,
      email: "student@example.com",
      name: "Juan Dela Cruz",
      deviceFingerprint: "device-phone-2",
      deviceLabel: "Android Chrome",
    });
    expect(r2.ok).toBe(true);

    // Same student tries Device 3 -> blocked by maxDevices=2
    const r3 = redeemLifetimeLicense({
      code,
      email: "student@example.com",
      name: "Juan Dela Cruz",
      deviceFingerprint: "device-tablet-3",
      deviceLabel: "iPad Safari",
    });
    expect(r3.ok).toBe(false);
    if (!r3.ok) expect(r3.code).toBe("DEVICE_LIMIT");
  });

  it("immediately invalidates active sessions when an administrator revokes a license", () => {
    const { plaintextCodes } = issueLifetimeLicenses({
      count: 1,
      maxDevices: 2,
      paymentReference: "REF-REV",
      actor: "admin",
    });
    const r1 = redeemLifetimeLicense({
      code: plaintextCodes[0],
      email: "revoked@example.com",
      name: "Test User",
      deviceFingerprint: "dev-1",
      deviceLabel: "Chrome",
    });
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;

    expect(verifyActiveStudentSession(r1.token)).not.toBeNull();

    const revoked = revokeLifetimeLicense(r1.license.id, "Chargeback / compromised", "admin");
    expect(revoked).toBe(true);

    // Session must immediately fail backend verification
    expect(verifyActiveStudentSession(r1.token)).toBeNull();
  });

  it("rejects tampered HMAC session tokens and enforces brute-force rate limiting", () => {
    const valid = signSessionToken({
      role: "admin",
      email: "admin@cele.ph",
      name: "Admin",
      issuedAt: Date.now(),
    });
    expect(verifySessionToken(valid)?.role).toBe("admin");
    expect(verifySessionToken(valid + "tamper")).toBeNull();

    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit("ip-1.2.3.4", 5).allowed).toBe(true);
    }
    const blocked = checkRateLimit("ip-1.2.3.4", 5);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);

    // Sanity check standalone code generator
    expect(generateAccessCode()).toMatch(/^CELE-/);
  });

  it("verifies signed codes and student sessions across Netlify serverless cold starts while rejecting forged codes", () => {
    const { plaintextCodes } = issueLifetimeLicenses({
      count: 1,
      maxDevices: 2,
      paymentReference: "NETLIFY-TEST",
      actor: "admin",
    });
    const genuineCode = plaintextCodes[0];

    // Simulate a completely different Netlify Lambda container with empty RAM
    resetPlatformStoreForTests();

    // Forged/guessed code MUST still fail
    const forged = redeemLifetimeLicense({
      code: "CELE-AAAA-BBBB-CCCC",
      email: "hacker@example.com",
      name: "Hacker",
      deviceFingerprint: "fp-hack",
      deviceLabel: "Chrome",
    });
    expect(forged.ok).toBe(false);

    // Genuine admin-issued signed code MUST succeed on the cold Lambda!
    const redeemed = redeemLifetimeLicense({
      code: genuineCode,
      email: "student@cele.ph",
      name: "Maria Santos",
      deviceFingerprint: "fp-student-1",
      deviceLabel: "Mobile Chrome",
    });
    expect(redeemed.ok).toBe(true);
    if (!redeemed.ok) return;

    // Simulate ANOTHER Lambda cold start when student checks /api/license/status
    resetPlatformStoreForTests();
    const verified = verifyActiveStudentSession(redeemed.token);
    expect(verified).not.toBeNull();
    expect(verified?.license.redeemedByEmail).toBe("student@cele.ph");
  });
});
