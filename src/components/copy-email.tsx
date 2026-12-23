"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy email address ${email}`}
      className="inline-flex h-12 max-w-full items-center gap-3 rounded-full border border-border bg-surface px-5 font-mono text-[13px] transition-colors hover:border-border-strong sm:text-sm"
    >
      <span aria-hidden className="text-muted">$</span>
      <span className="truncate">{email}</span>
      {copied ? <Check size={16} aria-hidden className="shrink-0 text-accent" /> : <Copy size={16} aria-hidden className="shrink-0 text-muted" />}
      <span role="status" className="sr-only">{copied ? "Email copied" : ""}</span>
    </button>
  );
}
