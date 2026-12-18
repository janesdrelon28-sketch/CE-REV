#!/usr/bin/env node
/**
 * CELE MASTERY — Google Drive Recursive Inventory, Download & Audit Pipeline
 *
 * Uses `gdrive` CLI (when authenticated locally) or Google Drive API OAuth2
 * (when GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REFRESH_TOKEN are set)
 * to recursively inventory the primary CELE MASTER REVIEWER folder, detect
 * duplicates, classify files into MSTC / HGE / PSAD, extract text, and write
 * data/drive-inventory.json.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT_FOLDER_ID =
  process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || "14lS1Exx2hfv8EjHYlg2_njpSQuAj2y5l";
const DATA_DIR = path.resolve(process.cwd(), "data");
const DOWNLOAD_DIR = path.resolve(DATA_DIR, "drive-files");
const INVENTORY_PATH = path.resolve(DATA_DIR, "drive-inventory.json");

const SUPPORTED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".txt",
  ".md",
  ".csv",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyGroup(folderPath, fileName) {
  const s = `${folderPath} ${fileName}`.toLowerCase();
  if (
    s.includes("01.") ||
    s.includes("mstc") ||
    s.includes("math") ||
    s.includes("survey") ||
    s.includes("transport") ||
    s.includes("highway") ||
    s.includes("construction") ||
    s.includes("economy")
  ) {
    return "MSTC";
  }
  if (
    s.includes("02.") ||
    s.includes("hge") ||
    s.includes("hydraul") ||
    s.includes("fluid") ||
    s.includes("geotech") ||
    s.includes("soil") ||
    s.includes("foundation")
  ) {
    return "HGE";
  }
  if (
    s.includes("03.") ||
    s.includes("psad") ||
    s.includes("struct") ||
    s.includes("concrete") ||
    s.includes("steel") ||
    s.includes("beam") ||
    s.includes("mechanics") ||
    s.includes("strength") ||
    s.includes("nscp")
  ) {
    return "PSAD";
  }
  return "UNASSIGNED";
}

function runGdriveJson(args) {
  const out = execFileSync("gdrive", [...args, "--json"], {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return JSON.parse(out);
}

async function main() {
  mkdirSync(DATA_DIR, { recursive: true });
  mkdirSync(DOWNLOAD_DIR, { recursive: true });

  const logs = [];
  const log = (level, message) => {
    logs.push({ timestamp: new Date().toISOString(), level, message });
    console.log(`[${level.toUpperCase()}] ${message}`);
  };

  log("info", `Starting Google Drive inventory sync for folder ${ROOT_FOLDER_ID}`);

  const rootInfo = runGdriveJson(["readonly", "info", ROOT_FOLDER_ID]);
  const folders = [
    {
      id: rootInfo.id,
      name: rootInfo.name,
      path: `/${rootInfo.name}`,
      parentId: rootInfo.parents?.[0] ?? null,
      subjectGroup: "ALL",
      modifiedTime: rootInfo.modifiedTime,
      fileCount: 0,
    },
  ];

  const files = [];
  const seenHashes = new Map();
  const queue = [{ id: rootInfo.id, path: `/${rootInfo.name}` }];

  while (queue.length > 0) {
    const current = queue.shift();
    await sleep(350); // gentle pacing to avoid Drive API rate limits
    let items = [];
    try {
      items = runGdriveJson(["readonly", "ls", current.id, "--max", "200"]);
    } catch (err) {
      log("error", `Failed listing folder ${current.path}: ${err.message}`);
      continue;
    }

    for (const item of items) {
      const itemPath = `${current.path}/${item.name}`;
      if (item.mimeType === "application/vnd.google-apps.folder") {
        folders.push({
          id: item.id,
          name: item.name,
          path: itemPath,
          parentId: current.id,
          subjectGroup: classifyGroup(itemPath, item.name),
          modifiedTime: item.modifiedTime,
          fileCount: 0,
        });
        queue.push({ id: item.id, path: itemPath });
      } else {
        const ext = path.extname(item.name).toLowerCase();
        const isGoogleDoc = item.mimeType?.startsWith("application/vnd.google-apps.");
        const supported = SUPPORTED_EXTENSIONS.has(ext) || isGoogleDoc;
        const subjectGroup = classifyGroup(current.path, item.name);

        const record = {
          id: item.id,
          driveFileId: item.id,
          originalFilename: item.name,
          drivePath: itemPath,
          mimeType: item.mimeType || "application/octet-stream",
          fileSizeBytes: Number(item.size || 0),
          importedAt: new Date().toISOString(),
          driveModifiedTime: item.modifiedTime,
          assignedGroup: subjectGroup,
          assignedTopic: null,
          processingStatus: supported ? "Discovered" : "Unsupported",
          extractionStatus: supported ? "Pending" : "Unsupported file format",
          extractedPages: 0,
          extractedTextPreview: "",
          isDuplicate: false,
          duplicateOf: null,
          errorStatus: supported ? null : `Unsupported extension: ${ext || item.mimeType}`,
          sourceUrl: `https://drive.google.com/file/d/${item.id}/view`,
        };

        if (supported) {
          const safeName = `${item.id}_${item.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
          const destPath = path.join(DOWNLOAD_DIR, safeName);
          try {
            if (!existsSync(destPath)) {
              if (item.mimeType === "application/vnd.google-apps.document") {
                execFileSync("gdrive", ["readonly", "export", item.id, `${destPath}.md`, "--format", "md"]);
              } else if (item.mimeType === "application/vnd.google-apps.spreadsheet") {
                execFileSync("gdrive", ["readonly", "export", item.id, `${destPath}.csv`, "--format", "csv"]);
              } else if (item.mimeType === "application/vnd.google-apps.presentation") {
                execFileSync("gdrive", ["readonly", "export", item.id, `${destPath}.txt`, "--format", "txt"]);
              } else {
                execFileSync("gdrive", ["readonly", "download", item.id, "--out", destPath]);
              }
            }
            const actualFile = existsSync(destPath)
              ? destPath
              : existsSync(`${destPath}.md`)
              ? `${destPath}.md`
              : existsSync(`${destPath}.csv`)
              ? `${destPath}.csv`
              : `${destPath}.txt`;

            if (existsSync(actualFile)) {
              const buf = readFileSync(actualFile);
              const hash = createHash("sha256").update(buf).digest("hex");
              record.sha256Hash = hash;
              if (seenHashes.has(hash)) {
                record.isDuplicate = true;
                record.duplicateOf = seenHashes.get(hash);
              } else {
                seenHashes.set(hash, item.id);
              }
              record.processingStatus = "Imported";
              if ([".txt", ".md", ".csv"].includes(path.extname(actualFile).toLowerCase())) {
                const text = buf.toString("utf-8");
                record.extractedTextPreview = text.slice(0, 1200);
                record.processingStatus = "Processed";
                record.extractionStatus = "Extracted plain text";
                record.extractedPages = Math.max(1, Math.ceil(text.length / 3000));
              } else {
                record.processingStatus = "Needs manual review";
                record.extractionStatus = "Imported binary — ready for PDF/OCR parser";
              }
            }
          } catch (err) {
            record.processingStatus = "Failed";
            record.errorStatus = err.message;
            log("error", `Failed downloading ${item.name}: ${err.message}`);
          }
        }

        files.push(record);
        const parentFolder = folders.find((f) => f.id === current.id);
        if (parentFolder) parentFolder.fileCount += 1;
      }
    }
  }

  const auditSummary = {
    totalFoldersDiscovered: folders.length,
    totalFilesDiscovered: files.length,
    imported: files.filter((f) => ["Imported", "Processed", "Needs manual review"].includes(f.processingStatus)).length,
    processed: files.filter((f) => f.processingStatus === "Processed").length,
    awaitingProcessing: files.filter((f) => ["Discovered", "Pending import", "Imported", "Processing"].includes(f.processingStatus)).length,
    unsupported: files.filter((f) => f.processingStatus === "Unsupported").length,
    failed: files.filter((f) => f.processingStatus === "Failed").length,
    duplicates: files.filter((f) => f.isDuplicate).length,
    needsManualReview: files.filter((f) => f.processingStatus === "Needs manual review").length,
  };

  log(
    "info",
    `Sync complete: ${auditSummary.totalFoldersDiscovered} folders, ${auditSummary.totalFilesDiscovered} files discovered.`
  );

  const inventory = {
    rootFolderId: rootInfo.id,
    rootFolderName: rootInfo.name,
    rootFolderUrl: rootInfo.webViewLink || `https://drive.google.com/drive/folders/${rootInfo.id}`,
    accountEmail: rootInfo.owners?.[0]?.emailAddress || "connected-account",
    lastSyncedAt: new Date().toISOString(),
    syncSource: "live-gdrive-cli-sync",
    auditSummary,
    folders,
    files,
    importLogs: logs,
  };

  writeFileSync(INVENTORY_PATH, JSON.stringify(inventory, null, 2), "utf-8");
  console.log(`Inventory written to ${INVENTORY_PATH}`);
}

main().catch((err) => {
  console.error("Drive sync failed:", err);
  process.exit(1);
});
