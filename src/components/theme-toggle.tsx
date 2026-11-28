"use client";

import { useTheme } from "next-themes";

/**
 * Labels swap with CSS on the html data-theme attribute, so the server render
 * matches the client and the button never changes size on load.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
      className="group inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 font-mono text-[12.5px] text-fg transition-[border-color,background-color] duration-300 hover:border-[color-mix(in_srgb,var(--fg)_35%,var(--line))]"
    >
      <span className="sr-only">Switch color theme</span>
      <span aria-hidden="true" className="relative inline-block size-3.5">
        <SunIcon className="absolute inset-0 size-3.5 opacity-0 transition-opacity duration-300 dark:opacity-100" />
        <MoonIcon className="absolute inset-0 size-3.5 opacity-100 transition-opacity duration-300 dark:opacity-0" />
      </span>
      <span aria-hidden="true" className="grid">
        <span className="col-start-1 row-start-1 invisible dark:visible">Light</span>
        <span className="col-start-1 row-start-1 visible dark:invisible">Dark</span>
      </span>
    </button>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}
