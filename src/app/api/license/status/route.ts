import { NextRequest, NextResponse } from "next/server";
import { verifyActiveStudentSession } from "@/lib/licensing";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("cele_student_session")?.value;
  const verified = verifyActiveStudentSession(token);
  if (!verified) {
    return NextResponse.json({ active: false, license: null });
  }
  const { license } = verified;
  return NextResponse.json({
    active: true,
    license: {
      id: license.id,
      codeMask: license.codeMask,
      status: license.status,
      maxDevices: license.maxDevices,
      devices: license.devices.map((d) => ({
        deviceLabel: d.deviceLabel,
        firstSeenAt: d.firstSeenAt,
        lastSeenAt: d.lastSeenAt,
      })),
      redeemedByEmail: license.redeemedByEmail,
      redeemedByName: license.redeemedByName,
      redeemedAt: license.redeemedAt,
      plan: "One-Time Payment · Lifetime Access",
    },
  });
}

export async function DELETE() {
  const res = NextResponse.json({ loggedOut: true });
  res.cookies.set("cele_student_session", "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
