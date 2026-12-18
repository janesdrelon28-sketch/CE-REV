"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FolderOpen,
  RefreshCw,
  Upload,
  FileText,
  ExternalLink,
  AlertTriangle,
  Plus,
  Trash2,
  Printer,
  Search,
  Eye,
} from "lucide-react";
import { DriveFileRecord, DriveInventory, ExamGroup } from "@/types/cele";
import { useCele } from "@/lib/storage";

function MaterialsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"drive" | "notebook">(
    searchParams.get("tab") === "notebook" ? "notebook" : "drive"
  );

  const { state, addUploadedMaterial, savePersonalNote, deletePersonalNote } = useCele();
  const [inventory, setInventory] = useState<DriveInventory | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("ALL");
  const [previewFile, setPreviewFile] = useState<DriveFileRecord | null>(null);

  // Notebook state
  const [noteTitle, setNoteTitle] = useState("");
  const [noteFolder, setNoteFolder] = useState("PSAD Notes");
  const [noteTags, setNoteTags] = useState("beam, nscp");
  const [noteBody, setNoteBody] = useState("");

  useEffect(() => {
    fetch("/api/drive/inventory")
      .then((r) => r.json())
      .then((d) => setInventory(d))
      .catch(() => {});
  }, []);

  const triggerSync = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/drive/inventory", { method: "POST" });
      const data = await res.json();
      setSyncMessage(data.message);
    } catch (e) {
      setSyncMessage((e as Error).message);
    } finally {
      setSyncing(false);
    }
  };

  const handleLocalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const lower = file.name.toLowerCase();
      let group: ExamGroup | "UNASSIGNED" = "UNASSIGNED";
      if (lower.includes("math") || lower.includes("survey") || lower.includes("mstc") || lower.includes("transpo")) group = "MSTC";
      else if (lower.includes("hydraul") || lower.includes("geotech") || lower.includes("soil") || lower.includes("hge")) group = "HGE";
      else if (lower.includes("struct") || lower.includes("beam") || lower.includes("psad") || lower.includes("concrete") || lower.includes("steel")) group = "PSAD";

      let previewText = "";
      let status: DriveFileRecord["processingStatus"] = "Imported";
      let extractionStatus = "Imported locally — ready for PDF/OCR viewing";

      if (file.type.startsWith("text/") || lower.endsWith(".md") || lower.endsWith(".csv") || lower.endsWith(".txt")) {
        previewText = (await file.text()).slice(0, 2000);
        status = "Processed";
        extractionStatus = "Full text extracted in browser";
      } else if (lower.endsWith(".pdf")) {
        status = "Processed";
        extractionStatus = "PDF ready in embedded viewer";
      }

      const duplicate = state.uploadedMaterials.find(
        (m) => m.originalFilename === file.name && m.fileSizeBytes === file.size
      );

      addUploadedMaterial({
        id: crypto.randomUUID(),
        originalFilename: file.name,
        drivePath: `/Local Upload/${file.name}`,
        mimeType: file.type || "application/octet-stream",
        fileSizeBytes: file.size,
        importedAt: new Date().toISOString(),
        assignedGroup: group,
        assignedTopic: null,
        processingStatus: status,
        extractionStatus,
        extractedPages: lower.endsWith(".pdf") ? 1 : Math.max(1, Math.ceil(previewText.length / 2500)),
        extractedTextPreview: previewText,
        isDuplicate: Boolean(duplicate),
        duplicateOf: duplicate?.id || null,
        errorStatus: null,
        localObjectUrl: URL.createObjectURL(file),
      });
    }
  };

  const allFiles: DriveFileRecord[] = [
    ...(inventory?.files || []),
    ...state.uploadedMaterials,
  ].filter(
    (f) =>
      (groupFilter === "ALL" || f.assignedGroup === groupFilter) &&
      (!search || `${f.originalFilename} ${f.drivePath} ${f.extractedTextPreview}`.toLowerCase().includes(search.toLowerCase()))
  );

  const totalDiscovered = (inventory?.auditSummary.totalFilesDiscovered || 0) + state.uploadedMaterials.length;
  const totalProcessed =
    (inventory?.auditSummary.processed || 0) +
    state.uploadedMaterials.filter((f) => f.processingStatus === "Processed").length;
  const totalDuplicates =
    (inventory?.auditSummary.duplicates || 0) +
    state.uploadedMaterials.filter((f) => f.isDuplicate).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold">My Materials, Google Drive Audit &amp; Notebook</h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Primary source: <span className="font-mono-num">CELE MASTER REVIEWER</span> (Google Drive) + local reviewer ingestion &amp; Personal Engineering Notebook.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("drive")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold border ${
              tab === "drive" ? "bg-[#0B192C] dark:bg-blue-600 text-white border-transparent" : "bg-[var(--bg-surface)]"
            }`}
          >
            Drive Inventory &amp; Files ({totalDiscovered})
          </button>
          <button
            type="button"
            onClick={() => setTab("notebook")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold border ${
              tab === "notebook" ? "bg-[#0B192C] dark:bg-blue-600 text-white border-transparent" : "bg-[var(--bg-surface)]"
            }`}
          >
            Personal Notebook ({state.personalNotes.length})
          </button>
        </div>
      </div>

      {tab === "drive" ? (
        <div className="space-y-6">
          {/* Complete Import Audit Summary */}
          <section className="surface-panel p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-[var(--accent)]" />
                  <h2 className="text-sm font-bold">
                    Google Drive Import Audit — {inventory?.rootFolderName || "CELE MASTER REVIEWER"}
                  </h2>
                </div>
                <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Connected Account: <span className="font-mono-num">{inventory?.accountEmail || "janesdrelon28@gmail.com"}</span> · Last Audit:{" "}
                  <span className="font-mono-num">{inventory ? new Date(inventory.lastSyncedAt).toLocaleString() : "—"}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {inventory?.rootFolderUrl && (
                  <a
                    href={inventory.rootFolderUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                  >
                    Open in Drive <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  disabled={syncing}
                  onClick={triggerSync}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-3.5 py-1.5 text-xs font-semibold"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} /> Sync Google Drive
                </button>
                <label className="inline-flex items-center gap-1.5 rounded-lg border bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:bg-[var(--bg-subtle)]">
                  <Upload className="h-3.5 w-3.5 text-[var(--accent)]" /> Upload Local Reviewer
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.txt,.md,.csv,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg"
                    onChange={handleLocalUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Audit Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
              {[
                { label: "Folders", val: inventory?.auditSummary.totalFoldersDiscovered ?? 4 },
                { label: "Files Discovered", val: totalDiscovered },
                { label: "Imported", val: (inventory?.auditSummary.imported ?? 0) + state.uploadedMaterials.length },
                { label: "Processed", val: totalProcessed },
                { label: "Awaiting", val: inventory?.auditSummary.awaitingProcessing ?? 0 },
                { label: "Needs Review", val: inventory?.auditSummary.needsManualReview ?? 0 },
                { label: "Unsupported / Failed", val: (inventory?.auditSummary.unsupported ?? 0) + (inventory?.auditSummary.failed ?? 0) },
                { label: "Duplicates", val: totalDuplicates },
              ].map((m) => (
                <div key={m.label} className="rounded-lg border p-2.5 bg-[var(--bg-canvas)]">
                  <div className="text-[10px] text-[var(--ink-muted)]">{m.label}</div>
                  <div className="text-lg font-bold font-mono-num mt-0.5">{m.val}</div>
                </div>
              ))}
            </div>

            {syncMessage && (
              <div className="rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 p-3 text-xs">
                {syncMessage}
              </div>
            )}

            {/* Live Folder Tree Discovered */}
            {inventory && (
              <div className="space-y-2 pt-2 border-t">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Verified Drive Folders ({inventory.folders.length})
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {inventory.folders
                    .filter((f) => f.subjectGroup !== "ALL")
                    .map((folder) => (
                      <div key={folder.id} className="rounded-lg border p-3 bg-[var(--bg-canvas)] text-xs">
                        <div className="font-mono-num text-[10px] font-semibold text-[var(--accent)]">
                          {folder.subjectGroup}
                        </div>
                        <div className="font-medium mt-0.5">{folder.name}</div>
                        <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                          Files currently in Drive: <span className="font-mono-num font-semibold">{folder.fileCount}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {totalDiscovered === 0 && (
              <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 text-xs flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Live Audit Confirmed 0 Files Inside CELE MASTER REVIEWER Subfolders:</strong>{" "}
                  All 3 subject folders in your Drive are accessible and currently empty. Upload your PDFs/PPTX/DOCX into those Drive folders and run{" "}
                  <code className="font-mono-num px-1 py-0.5 rounded bg-black/10">npm run drive:sync</code>, or click{" "}
                  <strong>Upload Local Reviewer</strong> above to ingest PDFs immediately.
                </div>
              </div>
            )}
          </section>

          {/* File Inventory Table */}
          <section className="surface-panel p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2 rounded-lg border bg-[var(--bg-canvas)] px-3 py-1.5 flex-1">
                <Search className="h-4 w-4 text-[var(--ink-muted)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search imported files or extracted text…"
                  className="flex-1 bg-transparent text-xs outline-none"
                />
              </div>
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="rounded-lg border bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
              >
                <option value="ALL">All Groups</option>
                <option value="MSTC">MSTC</option>
                <option value="HGE">HGE</option>
                <option value="PSAD">PSAD</option>
                <option value="UNASSIGNED">Unassigned</option>
              </select>
            </div>

            {allFiles.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)] py-6 text-center">
                No files in inventory yet. Upload a PDF/text reviewer above or populate your Google Drive folder and sync.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b text-[var(--ink-muted)]">
                    <tr>
                      <th className="py-2 pr-3">Filename</th>
                      <th className="py-2 pr-3">Group</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Size</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {allFiles.map((f) => (
                      <tr key={f.id}>
                        <td className="py-2.5 pr-3 font-medium">
                          <div className="flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                            <span>{f.originalFilename}</span>
                            {f.isDuplicate && (
                              <span className="rounded bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[10px]">
                                Duplicate
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)]">{f.extractionStatus}</div>
                        </td>
                        <td className="py-2.5 pr-3 font-mono-num">{f.assignedGroup}</td>
                        <td className="py-2.5 pr-3">
                          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium">
                            {f.processingStatus}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-mono-num">
                          {(f.fileSizeBytes / 1024).toFixed(1)} KB
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() => setPreviewFile(f)}
                            className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                          >
                            <Eye className="h-3.5 w-3.5" /> Preview
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Embedded PDF & Extracted Text Viewer */}
          {previewFile && (
            <section className="surface-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Document Viewer — {previewFile.originalFilename}</h3>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Close
                </button>
              </div>
              {previewFile.localObjectUrl && previewFile.originalFilename.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={previewFile.localObjectUrl}
                  title={previewFile.originalFilename}
                  className="w-full h-[65vh] rounded-lg border bg-white"
                />
              ) : (
                <pre className="rounded-lg border bg-[var(--bg-canvas)] p-4 text-xs whitespace-pre-wrap max-h-96 overflow-y-auto">
                  {previewFile.extractedTextPreview || "Binary file imported. Open original source to view."}
                </pre>
              )}
            </section>
          )}
        </div>
      ) : (
        /* PERSONAL ENGINEERING NOTEBOOK */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!noteTitle.trim() || !noteBody.trim()) return;
              savePersonalNote({
                title: noteTitle.trim(),
                folder: noteFolder.trim() || "General",
                tags: noteTags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean),
                content: noteBody,
                bookmarked: false,
              });
              setNoteTitle("");
              setNoteBody("");
            }}
            className="lg:col-span-5 surface-panel p-5 space-y-3 no-print"
          >
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[var(--accent)]" /> New Engineering Note
            </h2>
            <input
              type="text"
              required
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title (e.g., NSCP 2015 Shear Stirrup Spacing)"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={noteFolder}
                onChange={(e) => setNoteFolder(e.target.value)}
                placeholder="Folder"
                className="rounded-lg border bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={noteTags}
                onChange={(e) => setNoteTags(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="rounded-lg border bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
              />
            </div>
            <textarea
              rows={7}
              required
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Write formulas, solved steps, exam tips, or mistakes to remember…"
              className="w-full rounded-lg border bg-[var(--bg-canvas)] p-3 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-[#0B192C] dark:bg-blue-600 text-white px-4 py-2 text-xs font-semibold"
              >
                Save Note
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs"
              >
                <Printer className="h-3.5 w-3.5" /> Export PDF
              </button>
            </div>
          </form>

          <section className="lg:col-span-7 space-y-3">
            {state.personalNotes.length === 0 ? (
              <div className="surface-panel p-8 text-center text-xs text-[var(--ink-muted)]">
                Your Personal Engineering Notebook is empty. Add your first note on the left.
              </div>
            ) : (
              state.personalNotes.map((n) => (
                <article key={n.id} className="surface-panel p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono-num uppercase text-[var(--accent)] font-semibold">
                        {n.folder}
                      </span>
                      <h3 className="text-sm font-bold">{n.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePersonalNote(n.id)}
                      className="no-print p-1 text-[var(--ink-muted)] hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] whitespace-pre-wrap leading-relaxed">
                    {n.content}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {n.tags.map((t) => (
                      <span key={t} className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px]">
                        #{t}
                      </span>
                    ))}
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default function MaterialsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--ink-muted)]">Loading materials hub…</div>}>
      <MaterialsContent />
    </Suspense>
  );
}
