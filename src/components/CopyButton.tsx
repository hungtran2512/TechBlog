"use client";

import { useState } from "react";

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Đã copy",
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="code-copy-btn"
      style={{
        padding: "0.22rem 0.55rem",
        borderRadius: "6px",
        border: "1px solid var(--border-strong)",
        background: "var(--surface)",
        color: copied ? "var(--terminal-bright)" : "var(--text-secondary)",
        fontFamily: "var(--font-mono)",
        fontSize: "0.72rem",
        cursor: "pointer",
      }}
    >
      {copied ? copiedLabel : label}
    </button>
  );
}
