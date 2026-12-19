import { NextRequest, NextResponse } from "next/server";
import {
  issueLifetimeLicenses,
  loadPlatformStore,
  revokeLifetimeLicense,
  savePlatformStore,
  verifySessionToken,
} from "@/lib/licensing";

function requireAdmin(req: NextRequest) {
  const token = req.cookies.get("cele_admin_session")?.value;
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== "admin") return null;
  return payload;
}

export async function GET(req: NextRequest) {
  const admin = requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized administrator access." }, { status: 401 });
  }
  const store = loadPlatformStore();
  // Never return codeHash to the client
  const safeLicenses = store.licenses.map((l) => ({
    id: l.id,
    codeMask: l.codeMask,
    status: l.status,
    maxDevices: l.maxDevices,
    paymentReference: l.paymentReference,
    isComplimentary: l.isComplimentary,
    redeemedByEmail: l.redeemedByEmail,
    redeemedByName: l.redeemedByName,
    redeemedAt: l.redeemedAt,
    revokedAt: l.revokedAt,
    revokeReason: l.revokeReason,
    devicesCount: l.devices.length,
    devices: l.devices.map((d) => ({
      deviceLabel: d.deviceLabel,
      lastSeenAt: d.lastSeenAt,
    })),
    createdAt: l.createdAt,
  }));

  return NextResponse.json({
    licenses: safeLicenses,
    auditLogs: store.auditLogs.slice(0, 50),
  });
}

export async function POST(req: NextRequest) {
  const admin = requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized administrator access." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      count?: number;
      maxDevices?: number;
      paymentReference?: string;
      isComplimentary?: boolean;
    };
    const { plaintextCodes, records } = issueLifetimeLicenses({
      count: Number(body.count || 1),
      maxDevices: Number(body.maxDevices || 2),
      paymentReference: body.paymentReference || "ONE-TIME-PAYMENT-VERIFIED",
      isComplimentary: Boolean(body.isComplimentary),
      actor: admin.email,
    });
    return NextResponse.json({
      issued: records.length,
      plaintextCodes, // Shown once to admin for distribution; only hashes are stored
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const admin = requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized administrator access." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      licenseId?: string;
      action?: "revoke" | "reset_devices";
      reason?: string;
    };

    if (!body.licenseId) {
      return NextResponse.json({ error: "licenseId is required." }, { status: 400 });
    }

    if (body.action === "reset_devices") {
      const store = loadPlatformStore();
      const lic = store.licenses.find((l) => l.id === body.licenseId);
      if (!lic) return NextResponse.json({ error: "License not found." }, { status: 404 });
      lic.devices = [];
      savePlatformStore(store);
      return NextResponse.json({ ok: true });
    }

    const ok = revokeLifetimeLicense(
      body.licenseId,
      body.reason || "Revoked by administrator",
      admin.email
    );
    if (!ok) return NextResponse.json({ error: "License not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
