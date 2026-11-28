import type { Metadata } from "next";
import { FrameLoader } from "./frame-loader";

/**
 * Runs the bubbles-bg package on its own, inside an iframe on /lab/bubbles.
 * The package never stops its animation loop after unmount, so it lives in a
 * document that the lab page throws away whenever it is done with it.
 */
export const metadata: Metadata = {
  title: "Bubbles frame",
  robots: { index: false, follow: false },
};

export default function BubblesFramePage() {
  return <FrameLoader />;
}
