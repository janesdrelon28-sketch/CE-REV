"use client";

import React, { useMemo, useState } from "react";
import katex from "katex";
import { Check, Copy } from "lucide-react";

interface MathBlockProps {
  latex: string;
  display?: boolean;
  copyable?: boolean;
  className?: string;
}

export function MathBlock({
  latex,
  display = false,
  copyable = false,
  className = "",
}: MathBlockProps) {
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(latex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (!display) {
    return (
      <span
        className={`inline-block align-middle ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className={`relative group rounded-lg border px-4 py-3 overflow-x-auto bg-[var(--bg-subtle)] ${className}`}
    >
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {copyable && (
        <button
          type="button"
          onClick={handleCopy}
          title="Copy LaTeX equation"
          className="no-print absolute top-2 right-2 inline-flex items-center gap-1 rounded-md border bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--ink-secondary)] opacity-80 hover:opacity-100 transition-smooth"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "LaTeX"}
        </button>
      )}
    </div>
  );
}
