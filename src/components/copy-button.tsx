"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { swap, useShouldReduceMotion, useTempoTransition } from "@/lib/motion";

type State = "idle" | "copied" | "failed";

const TIP: Record<State, string> = { idle: "Copy email", copied: "Copied", failed: "Copy failed" };

export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [state, setState] = useState<State>("idle");
  const [tipOpen, setTipOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const t = useTempoTransition(swap.transition);
  // With reduced motion the icons only fade and blur; nothing scales.
  const iconScale = useShouldReduceMotion() ? 1 : swap.scale;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    // Keep the tooltip up so the result shows next to the button.
    setTipOpen(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  const labels: [State, string][] = [
    ["idle", label],
    ["copied", "Copied"],
    ["failed", "Select it"],
  ];

  return (
    <>
      <Tooltip open={tipOpen} onOpenChange={setTipOpen}>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={copy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line bg-card px-2.5 py-1 font-mono text-xs text-mut transition-colors duration-200 hover:text-fg"
          >
            <span aria-hidden="true" className="relative inline-flex size-3">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={state === "copied" ? "check" : "copy"}
                  className="absolute inset-0 origin-center"
                  initial={{ opacity: 0, scale: iconScale, filter: swap.blur }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: iconScale, filter: swap.blur }}
                  transition={t}
                >
                  {state === "copied" ? (
                    <CheckIcon className="size-3 text-v" strokeWidth={2.5} />
                  ) : (
                    <CopyIcon className="size-3" strokeWidth={2} />
                  )}
                </motion.span>
              </AnimatePresence>
            </span>
            <span aria-hidden="true" className="grid">
              {/* All labels share one cell so the width never jumps. Text fades and blurs, never scales. */}
              {labels.map(([s, text]) => (
                <motion.span
                  key={s}
                  className="col-start-1 row-start-1"
                  initial={false}
                  animate={state === s ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: swap.blur }}
                  transition={t}
                >
                  {text}
                </motion.span>
              ))}
            </span>
            <span className="sr-only">{label} email address</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">{TIP[state]}</TooltipContent>
      </Tooltip>
      <span role="status" className="sr-only">
        {state === "copied" ? "Email copied" : state === "failed" ? "Copy failed, select the address instead" : ""}
      </span>
    </>
  );
}
