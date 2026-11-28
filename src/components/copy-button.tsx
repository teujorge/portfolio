"use client";

import { useEffect, useRef, useState } from "react";

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1 font-mono text-xs text-mut transition-colors duration-200 hover:text-fg"
      >
        <span aria-hidden="true" className="grid">
          {/* Both labels share one cell so the width never jumps. */}
          <span className={`col-start-1 row-start-1 ${state === "idle" ? "" : "invisible"}`}>{label}</span>
          <span className={`col-start-1 row-start-1 ${state === "copied" ? "" : "invisible"}`}>Copied</span>
          <span className={`col-start-1 row-start-1 ${state === "failed" ? "" : "invisible"}`}>Select it</span>
        </span>
        <span className="sr-only">{label} email address</span>
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Email copied" : state === "failed" ? "Copy failed, select the address instead" : ""}
      </span>
    </>
  );
}
