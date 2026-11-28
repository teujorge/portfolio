"use client";

import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import { TooltipProvider } from "@/components/ui/tooltip";

/** One place to set the pace of every animation. Above 1 is slower, below 1 is snappier. */
const TEMPO = 1;

/**
 * Animate UI tokens and tempo, reduced motion for any Motion element on the page
 * (transforms off, fades stay), and a shared tooltip delay.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <AnimateUIProvider tempo={TEMPO} reducedMotion="user">
      <ReducedMotionConfig>
        <TooltipProvider delayDuration={400} skipDelayDuration={200}>
          {children}
        </TooltipProvider>
      </ReducedMotionConfig>
    </AnimateUIProvider>
  );
}
