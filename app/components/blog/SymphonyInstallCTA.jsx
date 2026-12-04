"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

const INSTALL_CMD =
  "curl -fsSL https://raw.githubusercontent.com/Sarthakischauhan/symphony/main/install.sh | sh";

export default function SymphonyInstallCTA() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in non-secure contexts
    }
  };

  return (
    <div className="not-prose mt-5 flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={handleCopy}
        title={INSTALL_CMD}
        aria-label="Copy Symphony install command"
        className="group inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#EDEDED] px-3.5 py-2 font-mono text-xs text-[#0A0A0A] transition-opacity hover:opacity-90"
      >
        <span className="opacity-60" aria-hidden="true">
          $
        </span>
        <span>curl -fsSL …/install.sh | sh</span>
        <span className="ml-0.5 inline-flex items-center text-[#0A0A0A]/70" role="status" aria-live="polite">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </span>
      </button>

      <a
        href="https://symphony.sarchauhan.dev"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/20 px-3.5 py-2 text-xs font-medium text-[#EDEDED] transition-colors hover:border-white/40 hover:bg-white/[0.05]"
      >
        <span>Explore Symphony</span>
        <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
      </a>
    </div>
  );
}
