"use client";

import { useLayoutEffect } from "react";

/**
 * Marks <html> while the resume is the page on screen, so resume.css can turn the page white.
 *
 * It has to be an effect and not a CSS `:has(.rs-page)` check: after a client-side navigation
 * Next keeps the previous route in the DOM, hidden, so its markup is still there on other pages.
 * React runs this cleanup when the route is hidden and runs the effect again when it comes back.
 */
export function ResumeRoot() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-resume", "");
    return () => root.removeAttribute("data-resume");
  }, []);

  return null;
}
