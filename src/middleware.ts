import { NextRequest, NextResponse } from "next/server";

/**
 * CELE MASTERY — Edge / Server-Side Lifetime Access Gate Middleware
 *
 * Blocks ALL protected pages and platform APIs unless the visitor presents a
 * valid HMAC-SHA256 signed `cele_student_session` or `cele_admin_session` HttpOnly cookie.
 * Uses Web Crypto API so it runs identically on Netlify Edge, Vercel, and Node.
 */

const PUBLIC_PATHS = new Set([
  "/activate",
  "/login",
  "/admin",
  "/api/license/activate",
  "/api/license/status",
  "/api/admin/auth",
  "/api/admin/licenses",
  "/api/admin/content",
  "/manifest.json",
  "/icon.svg",
  "/sw.js",
  "/favicon.ico",
]);

function getSessionSecret() {
  return process.env.SESSION_SECRET || "cele-mastery-prod-session-secret-v2";
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function verifySignedCookie(token: string | undefined): Promise<boolean> {
  if (!token || !token.includes(".")) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return false;

  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(getSessionSecret()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const mac = await crypto.subtle.sign("HMAC", key, enc.encode(encoded));
    const expected = bytesToBase64Url(new Uint8Array(mac));

    if (expected.length !== sig.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) {
      diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/_next/") ||
    PUBLIC_PATHS.has(pathname)
  ) {
    return NextResponse.next();
  }

  const studentToken = req.cookies.get("cele_student_session")?.value;
  const adminToken = req.cookies.get("cele_admin_session")?.value;

  const hasValidAccess =
    (await verifySignedCookie(studentToken)) ||
    (await verifySignedCookie(adminToken));

  if (hasValidAccess) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Lifetime access code required." },
      { status: 401 }
    );
  }

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/activate";
  loginUrl.search = "";
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
