"use client";

import { useTheme } from "next-themes";
import { AnimateIcon } from "@animate-ui/react/icons";
import { Moon } from "@/components/animate-ui/icons/moon";
import { Sun } from "@/components/animate-ui/icons/sun";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Labels swap with CSS on the html data-theme attribute, so the server render
 * matches the client and the button never changes size on load.
 * The icon plays once on hover (fine pointers only, and not with reduced motion).
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const next = resolvedTheme === "light" ? "dark" : "light";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <AnimateIcon animateOnHover asChild>
          <button
            type="button"
            onClick={() => setTheme(next)}
            className="group inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 max-[379px]:p-2 font-mono text-[12.5px] text-fg transition-[border-color,background-color] duration-300 hover:border-[color-mix(in_srgb,var(--fg)_35%,var(--line))]"
          >
            <span className="sr-only">Switch color theme</span>
            <span aria-hidden="true" className="relative inline-block size-3.5">
              <Sun className="absolute inset-0 size-3.5 opacity-0 transition-opacity duration-300 dark:opacity-100" />
              <Moon className="absolute inset-0 size-3.5 opacity-100 transition-opacity duration-300 dark:opacity-0" />
            </span>
            {/* Icon only on the narrowest phones so the nav stays on one line. */}
            <span aria-hidden="true" className="grid max-[379px]:hidden">
              <span className="col-start-1 row-start-1 invisible dark:visible">Light</span>
              <span className="col-start-1 row-start-1 visible dark:invisible">Dark</span>
            </span>
          </button>
        </AnimateIcon>
      </TooltipTrigger>
      <TooltipContent side="bottom">Switch to {next} theme</TooltipContent>
    </Tooltip>
  );
}
