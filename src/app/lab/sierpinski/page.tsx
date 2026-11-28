import type { Metadata } from "next";
import { LabIntro } from "../_components/lab-intro";
import { pageMetadata } from "../../_meta/seo";
import { TriangleSim } from "./triangle-sim";

export const metadata: Metadata = pageMetadata({
  title: "Sierpiński triangle · Lab",
  description: "Draw the Sierpiński triangle with the chaos game: jump halfway to a random corner, over and over.",
  path: "/lab/sierpinski",
});

export default function SierpinskiPage() {
  return (
    <>
      <LabIntro kind="Fractal" title="Sierpiński triangle">
        <p>
          A fractal described by Wacław Sierpiński in 1915. Zoom into any corner and you find the same triangle again.
        </p>
        <p>
          This draws it with the chaos game. Start at a random spot. Pick one of the three corners at random, jump
          halfway there, and drop a dot. Repeat a few thousand times. Random jumps, and still the same shape every
          time.
        </p>
      </LabIntro>
      <TriangleSim />
    </>
  );
}
