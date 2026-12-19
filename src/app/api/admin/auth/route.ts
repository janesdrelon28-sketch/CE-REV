import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  getAdminSecret,
  signSessionToken,
  verifySessionToken,
} from "@/lib/licensing";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("cele_admin_session")?.value;
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== "admin") {
    return NextResponse.json({ authenticated: false });
  }
  return NextResponse.json({ authenticated: true, admin: payload.email });
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { secret?: string };
    const provided = Buffer.from((body.secret || "").trim());
    const expected = Buffer.from(getAdminSecret());

    if (
      provided.length !== expected.length ||
      !crypto.timingSafeEqual(provided, expected)
    ) {
      return NextResponse.json(
        { error: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      role: "admin",
      email: "admin@cele-mastery",
      name: "Administrator",
      issuedAt: Date.now(),
    });

    const res = NextResponse.json({ authenticated: true });
    res.cookies.set("cele_admin_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8, // 8 hours
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set("cele_admin_session", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
