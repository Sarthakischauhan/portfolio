"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyInstall({ command }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      return; // Clipboard is unavailable outside secure contexts
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };

  const icon = "col-start-1 row-start-1 h-4 w-4 transition duration-200 ease-[var(--ease-out)]";

  return (
    <button
      type="button"
      onClick={copy}
      title={command}
      aria-label={`Copy ${command}`}
      className="relative -mr-3 grid h-11 w-11 shrink-0 place-items-center text-ink/60 transition hover:text-ink active:scale-90"
    >
      <span className="grid">
        <Copy aria-hidden="true" className={`${icon} ${copied ? "scale-50 opacity-0" : ""}`} />
        <Check aria-hidden="true" className={`${icon} ${copied ? "" : "scale-50 opacity-0"}`} />
      </span>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
