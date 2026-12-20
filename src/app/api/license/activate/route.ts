import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  redeemLifetimeLicense,
} from "@/lib/licensing";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  const rl = checkRateLimit(`activate:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Too many activation attempts. Please wait ${Math.ceil(rl.retryAfterSec / 60)} minute(s) before trying again.`,
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  try {
    const body = (await req.json()) as {
      code?: string;
      email?: string;
      name?: string;
      deviceFingerprint?: string;
      deviceLabel?: string;
    };

    const code = (body.code || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const name = (body.name || "").trim();

    if (!code || code.length < 8) {
      return NextResponse.json(
        { error: "Please enter a valid CELE MASTERY lifetime access code." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address to bind your lifetime license." },
        { status: 400 }
      );
    }

    const result = redeemLifetimeLicense({
      code,
      email,
      name,
      deviceFingerprint: body.deviceFingerprint || req.headers.get("user-agent") || "browser",
      deviceLabel: body.deviceLabel || "Web Browser",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.message }, { status: 403 });
    }

    const res = NextResponse.json({
      activated: true,
      license: {
        id: result.license.id,
        codeMask: result.license.codeMask,
        status: result.license.status,
        maxDevices: result.license.maxDevices,
        devicesUsed: result.license.devices.length,
        redeemedByEmail: result.license.redeemedByEmail,
        redeemedByName: result.license.redeemedByName,
        redeemedAt: result.license.redeemedAt,
        plan: "One-Time Payment · Lifetime Access",
      },
    });

    res.cookies.set("cele_student_session", result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365, // 1 year rolling session; revoked immediately on backend check
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process activation request." },
      { status: 400 }
    );
  }
}
