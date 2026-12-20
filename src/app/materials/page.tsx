"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FolderOpen,
  Upload,
  FileText,
  Plus,
  Trash2,
  Printer,
  Search,
  Eye,
  Download,
  Bookmark,
} from "lucide-react";
import { DriveFileRecord, ExamGroup } from "@/types/cele";
import { useCele } from "@/lib/storage";
import { MathBlock } from "@/components/MathBlock";

interface CatalogDoc {
  id: string;
  title: string;
  description: string;
  examGroup: string;
  folderName: string;
  filename: string;
  fileSizeBytes: number;
  updatedAt: string;
  sections?: { heading: string; bullets: string[]; equation?: string }[];
}

function MaterialsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"library" | "notebook">(
    searchParams.get("tab") === "notebook" ? "notebook" : "library"
  );

  const { state, addUploadedMaterial, savePersonalNote, deletePersonalNote } = useCele();
  const [catalogDocs, setCatalogDocs] = useState<CatalogDoc[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [bookmarkedDocIds, setBookmarkedDocIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("ALL");
  const [previewFile, setPreviewFile] = useState<DriveFileRecord | null>(null);
  const [activeCatalogDoc, setActiveCatalogDoc] = useState<CatalogDoc | null>(null);

  const [noteTitle, setNoteTitle] = useState("");
  const [noteFolder, setNoteFolder] = useState("PSAD Notes");
  const [noteTags, setNoteTags] = useState("beam, nscp");
  const [noteBody, setNoteBody] = useState("");

  useEffect(() => {
    fetch("/api/platform/public")
      .then((r) => r.json())
      .then((d) => setCatalogDocs(d.reviewers || []))
      .catch(() => {})
      .finally(() => setLoadingCatalog(false));
  }, []);

  const toggleDocBookmark = (id: string) => {
    setBookmarkedDocIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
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
      let extractionStatus = "Stored in library";

      if (file.type.startsWith("text/") || lower.endsWith(".md") || lower.endsWith(".csv") || lower.endsWith(".txt")) {
        previewText = (await file.text()).slice(0, 2000);
        status = "Processed";
        extractionStatus = "Full text extracted";
      } else if (lower.endsWith(".pdf")) {
        status = "Processed";
        extractionStatus = "PDF ready in built-in viewer";
      }

      const duplicate = state.uploadedMaterials.find(
        (m) => m.originalFilename === file.name && m.fileSizeBytes === file.size
      );

      addUploadedMaterial({
        id: crypto.randomUUID(),
        originalFilename: file.name,
        drivePath: `/Reviewers/${group}/${file.name}`,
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

  const filteredCatalog = catalogDocs.filter(
    (d) =>
      (groupFilter === "ALL" || d.examGroup === groupFilter) &&
      (!search || `${d.title} ${d.description} ${d.filename}`.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredLocal = state.uploadedMaterials.filter(
    (f) =>
      (groupFilter === "ALL" || f.assignedGroup === groupFilter) &&
      (!search || `${f.originalFilename} ${f.extractedTextPreview}`.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold">Integrated Reviewer Library &amp; Personal Notebook</h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            Organized PRC CELE PDF reviewers, built-in document viewing, downloads, and private engineering notes.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("library")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
              tab === "library" ? "bg-[#0F172A] dark:bg-blue-600 text-white border-transparent" : "bg-[var(--bg-surface)]"
            }`}
          >
            Reviewer Library ({catalogDocs.length + state.uploadedMaterials.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("notebook")}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold border cursor-pointer ${
              tab === "notebook" ? "bg-[#0F172A] dark:bg-blue-600 text-white border-transparent" : "bg-[var(--bg-surface)]"
            }`}
          >
            Personal Notebook ({state.personalNotes.length})
          </button>
        </div>
      </div>

      {tab === "library" ? (
        <div className="space-y-6">
          {/* Search + Filter + Upload Toolbar */}
          <section className="surface-panel p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 flex-1">
                <Search className="h-4 w-4 text-[var(--ink-muted)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search reviewers by title, subject, or filename…"
                  className="flex-1 bg-transparent text-xs outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  className="rounded-lg border bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                >
                  <option value="ALL">All CELE Groups</option>
                  <option value="MSTC">MSTC (35%)</option>
                  <option value="HGE">HGE (30%)</option>
                  <option value="PSAD">PSAD (35%)</option>
                </select>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer">
                  <Upload className="h-3.5 w-3.5" /> Add Local PDF / Note
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.txt,.md,.csv,.png,.jpg,.jpeg"
                    onChange={handleLocalUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Official Platform Reviewer Catalog (Managed by Admin CMS) */}
            <div className="space-y-2.5 pt-2 border-t">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                <FolderOpen className="h-3.5 w-3.5 text-[var(--accent)]" /> Platform Reviewer Modules {loadingCatalog ? "(Loading…)" : `(${filteredCatalog.length})`}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {filteredCatalog.map((doc) => {
                  const saved = bookmarkedDocIds.includes(doc.id);
                  return (
                    <article key={doc.id} className="rounded-xl border p-4 bg-[var(--bg-canvas)] flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-[#0F172A] dark:bg-blue-600 text-white px-2 py-0.5 text-[10px] font-mono-num font-bold">
                            {doc.examGroup}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleDocBookmark(doc.id)}
                            className={`p-1 rounded cursor-pointer ${saved ? "text-amber-500" : "text-[var(--ink-muted)]"}`}
                            title="Bookmark reviewer"
                          >
                            <Bookmark className="h-3.5 w-3.5" fill={saved ? "currentColor" : "none"} />
                          </button>
                        </div>
                        <h3 className="text-sm font-bold leading-snug">{doc.title}</h3>
                        <p className="text-xs text-[var(--ink-secondary)] line-clamp-2">{doc.description}</p>
                      </div>
                      <div className="pt-2 border-t flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)] font-mono-num">
                        <span>{(doc.fileSizeBytes / 1024).toFixed(0)} KB · PDF</span>
                        <button
                          type="button"
                          onClick={() => setActiveCatalogDoc(doc)}
                          className="inline-flex items-center gap-1 font-sans font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" /> Open Reviewer
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Built-In Platform Reviewer Reader (Printable to PDF) */}
          {activeCatalogDoc && (
            <section className="surface-panel p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
                <div>
                  <span className="rounded bg-[#0F172A] dark:bg-blue-600 text-white px-2 py-0.5 text-[10px] font-mono-num font-bold">
                    {activeCatalogDoc.examGroup} · {activeCatalogDoc.folderName}
                  </span>
                  <h2 className="text-lg font-bold mt-1.5">{activeCatalogDoc.title}</h2>
                  <p className="text-xs text-[var(--ink-secondary)] mt-0.5">{activeCatalogDoc.description}</p>
                </div>
                <div className="flex items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" /> Save / Print PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveCatalogDoc(null)}
                    className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>

              {activeCatalogDoc.sections && activeCatalogDoc.sections.length > 0 ? (
                <div className="space-y-5">
                  {activeCatalogDoc.sections.map((sec, i) => (
                    <div key={i} className="rounded-xl border p-4 bg-[var(--bg-canvas)] space-y-3">
                      <h3 className="text-sm font-bold">{sec.heading}</h3>
                      {sec.equation && <MathBlock latex={sec.equation} display copyable />}
                      <ul className="list-disc pl-5 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                        {sec.bullets.map((b, idx) => (
                          <li key={idx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--ink-secondary)]">
                  Document metadata registered ({activeCatalogDoc.filename}). Upload the full PDF file via the button above to preview pages inline.
                </p>
              )}
            </section>
          )}

          {/* Student's Personal Uploaded PDFs & Viewer */}
          <section className="surface-panel p-5 space-y-4">
            <h2 className="text-sm font-bold">My Uploaded PDFs &amp; Study Files ({filteredLocal.length})</h2>
            {filteredLocal.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)] py-6 text-center">
                No personal files uploaded yet. Click <strong>Add Local PDF / Note</strong> above to view and search your own PDFs directly inside CELE MASTERY.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b text-[var(--ink-muted)]">
                    <tr>
                      <th className="py-2 pr-3">Filename</th>
                      <th className="py-2 pr-3">Group</th>
                      <th className="py-2 pr-3">Size</th>
                      <th className="py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredLocal.map((f) => (
                      <tr key={f.id}>
                        <td className="py-2.5 pr-3 font-medium">
                          <div className="flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5 text-[var(--accent)]" />
                            <span>{f.originalFilename}</span>
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 font-mono-num">{f.assignedGroup}</td>
                        <td className="py-2.5 pr-3 font-mono-num">{(f.fileSizeBytes / 1024).toFixed(1)} KB</td>
                        <td className="py-2.5 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPreviewFile(f)}
                            className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </button>
                          {f.localObjectUrl && (
                            <a
                              href={f.localObjectUrl}
                              download={f.originalFilename}
                              className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:underline"
                            >
                              <Download className="h-3.5 w-3.5" /> Download
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {previewFile && (
            <section className="surface-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Built-In PDF Viewer — {previewFile.originalFilename}</h3>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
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
                  {previewFile.extractedTextPreview || "File stored in library."}
                </pre>
              )}
            </section>
          )}
        </div>
      ) : (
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
                className="rounded-lg bg-[#2563EB] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Save Note
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs cursor-pointer"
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
                      className="no-print p-1 text-[var(--ink-muted)] hover:text-red-600 cursor-pointer"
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
    <Suspense fallback={<div className="p-8 text-sm text-[var(--ink-muted)]">Loading library…</div>}>
      <MaterialsContent />
    </Suspense>
  );
}
