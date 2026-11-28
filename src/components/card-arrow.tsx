"use client";

import { nudgeCss } from "@/lib/motion";

/** Corner arrow on link cards. It nudges on card hover (CSS in globals.css), timed by the shared spring token. */
export function CardArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="case-arrow absolute top-5 right-5 size-5 text-mut group-hover:text-fg"
      style={{ transition: `transform ${nudgeCss.duration}ms ${nudgeCss.easing}, color 200ms ease-out` }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}
