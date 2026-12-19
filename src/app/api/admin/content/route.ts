import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  AnnouncementRecord,
  loadPlatformStore,
  ReviewerDocRecord,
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
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const store = loadPlatformStore();
  return NextResponse.json({
    announcements: store.announcements,
    reviewers: store.reviewers,
  });
}

export async function POST(req: NextRequest) {
  const admin = requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const store = loadPlatformStore();

    if (body.kind === "announcement") {
      const ann: AnnouncementRecord = {
        id: crypto.randomUUID(),
        title: String(body.title || "").trim(),
        body: String(body.body || "").trim(),
        category: body.category || "Platform Update",
        published: true,
        createdAt: new Date().toISOString(),
      };
      if (!ann.title || !ann.body) {
        return NextResponse.json({ error: "Title and body are required." }, { status: 400 });
      }
      store.announcements.unshift(ann);
      store.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor: admin.email,
        action: "PUBLISH_ANNOUNCEMENT",
        target: ann.title,
        timestamp: new Date().toISOString(),
      });
      savePlatformStore(store);
      return NextResponse.json({ announcement: ann });
    }

    if (body.kind === "reviewer") {
      const doc: ReviewerDocRecord = {
        id: crypto.randomUUID(),
        title: String(body.title || "").trim(),
        description: String(body.description || "").trim(),
        examGroup: body.examGroup || "PSAD",
        folderName: String(body.folderName || "General Reviewers").trim(),
        filename: String(body.filename || "reviewer.pdf").trim(),
        fileSizeBytes: Number(body.fileSizeBytes || 0),
        updatedAt: new Date().toISOString(),
        published: true,
      };
      if (!doc.title) {
        return NextResponse.json({ error: "Document title is required." }, { status: 400 });
      }
      store.reviewers.unshift(doc);
      store.auditLogs.unshift({
        id: crypto.randomUUID(),
        actor: admin.email,
        action: "ADD_REVIEWER_DOC",
        target: doc.title,
        timestamp: new Date().toISOString(),
      });
      savePlatformStore(store);
      return NextResponse.json({ reviewer: doc });
    }

    return NextResponse.json({ error: "Unknown content kind." }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  const store = loadPlatformStore();

  if (kind === "announcement") {
    store.announcements = store.announcements.filter((a) => a.id !== id);
  } else if (kind === "reviewer") {
    store.reviewers = store.reviewers.filter((r) => r.id !== id);
  }
  savePlatformStore(store);
  return NextResponse.json({ ok: true });
}
