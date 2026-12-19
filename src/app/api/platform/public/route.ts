import { NextResponse } from "next/server";
import { loadPlatformStore } from "@/lib/licensing";

export async function GET() {
  const store = loadPlatformStore();
  return NextResponse.json({
    announcements: store.announcements.filter((a) => a.published),
    reviewers: store.reviewers.filter((r) => r.published),
  });
}
