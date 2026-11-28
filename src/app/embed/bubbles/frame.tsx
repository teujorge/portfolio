"use client";

import { useState } from "react";
import Bubbles from "bubbles-bg";
import { fromQuery } from "../../lab/bubbles/settings";

/**
 * Settings come from the query string once. The lab page loads a new URL to
 * change them, which throws this document (and the package's loop) away.
 */
export function Frame() {
  // Read once: a stable colors array keeps the package from rebuilding its bubbles.
  const [settings] = useState(() => fromQuery(window.location.search));
  const { colors, ...rest } = settings;

  return (
    <div className="[&_canvas]:pointer-events-none [&_canvas]:fixed [&_canvas]:inset-0 [&_canvas]:-z-10 [&_canvas]:transition-opacity [&_canvas]:duration-1000">
      <Bubbles {...rest} colors={colors.length ? colors : undefined} />
    </div>
  );
}
