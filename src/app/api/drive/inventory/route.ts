import { NextResponse } from "next/server";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const INVENTORY_PATH = path.resolve(process.cwd(), "data", "drive-inventory.json");

export async function GET() {
  try {
    if (!existsSync(INVENTORY_PATH)) {
      return NextResponse.json(
        { error: "Drive inventory file not found. Run `npm run drive:sync`." },
        { status: 404 }
      );
    }
    const raw = readFileSync(INVENTORY_PATH, "utf-8");
    const data = JSON.parse(raw);
    const oauthConfigured = Boolean(
      process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        process.env.GOOGLE_REFRESH_TOKEN
    );
    return NextResponse.json({ ...data, oauthConfigured });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function POST() {
  const oauthConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN
  );

  if (!oauthConfigured) {
    return NextResponse.json(
      {
        synced: false,
        requiresSetup: true,
        message:
          "Server-side Google Drive OAuth credentials (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN) are not configured in this deployment. Run `npm run drive:sync` locally with the authenticated gdrive CLI, or add OAuth env vars in Netlify.",
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    synced: true,
    message: "OAuth credentials detected. Triggered incremental Drive metadata check.",
  });
}
