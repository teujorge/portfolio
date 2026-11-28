import type { Metadata } from "next";
import { LabIntro } from "../_components/lab-intro";
import { labTitle } from "../experiments";
import { TriangleSim } from "./triangle-sim";

export const metadata: Metadata = {
  title: labTitle("Sierpiński triangle"),
  description: "Draw the Sierpiński triangle with the chaos game: jump halfway to a random corner, over and over.",
};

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
