"use client";

import { useTheme } from "next-themes";
import { AnimateIcon } from "@animate-ui/react/icons";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ThemeToggler, type ThemeSelection } from "@animate-ui/react/primitives/effects/theme-toggler";
import { Moon } from "@/components/animate-ui/icons/moon";
import { Sun } from "@/components/animate-ui/icons/sun";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** The wipe's own tempo: 0.6 of Animate UI's 700ms, so switching feels quick. */
const WIPE_TEMPO = 0.6;

/**
 * Light and dark switch built on Animate UI's ThemeToggler: the new theme wipes in from the
 * right with a View Transition. Without View Transitions, or with reduced motion, it switches
 * at once. System is the default until the visitor picks a side.
 *
 * Labels and icons swap with CSS on the html "dark" class, so the server render matches the
 * client and the button never changes size on load.
 */
export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <AnimateUIProvider tempo={WIPE_TEMPO}>
      <ThemeToggler
        theme={(theme as ThemeSelection | undefined) ?? "system"}
        resolvedTheme={resolvedTheme === "dark" ? "dark" : "light"}
        setTheme={setTheme}
        direction="rtl"
      >
        {({ resolved, toggleTheme }) => {
          const next = resolved === "light" ? "dark" : "light";
          return (
            <Tooltip>
              <TooltipTrigger asChild>
                <AnimateIcon animateOnHover asChild>
                  <button
                    type="button"
                    onClick={() => toggleTheme(next)}
                    className="group inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 font-mono text-[12.5px] text-fg transition-[border-color,background-color] duration-300 hover:border-[color-mix(in_srgb,var(--fg)_35%,var(--line))] max-[379px]:p-2"
                  >
                    <span className="sr-only">Switch color theme</span>
                    <span aria-hidden="true" className="relative inline-block size-3.5">
                      <Sun className="absolute inset-0 size-3.5 opacity-0 transition-opacity duration-300 dark:opacity-100" />
                      <Moon className="absolute inset-0 size-3.5 opacity-100 transition-opacity duration-300 dark:opacity-0" />
                    </span>
                    {/* Icon only on the narrowest phones so the nav stays on one line. */}
                    <span aria-hidden="true" className="grid max-[379px]:hidden">
                      <span className="invisible col-start-1 row-start-1 dark:visible">Light</span>
                      <span className="visible col-start-1 row-start-1 dark:invisible">Dark</span>
                    </span>
                  </button>
                </AnimateIcon>
              </TooltipTrigger>
              <TooltipContent side="bottom">Switch to {next} theme</TooltipContent>
            </Tooltip>
          );
        }}
      </ThemeToggler>
    </AnimateUIProvider>
  );
}
