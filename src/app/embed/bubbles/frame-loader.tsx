"use client";

import dynamic from "next/dynamic";

/** Client only: the package reads window sizes as soon as it runs. */
const Frame = dynamic(() => import("./frame").then((m) => m.Frame), { ssr: false });

export function FrameLoader() {
  return <Frame />;
}
