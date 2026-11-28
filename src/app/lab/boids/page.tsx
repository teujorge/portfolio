import type { Metadata } from "next";
import { LabIntro } from "../_components/lab-intro";
import { pageMetadata } from "../../_meta/seo";
import { BoidsSim } from "./boids-sim";

export const metadata: Metadata = pageMetadata({
  title: "Boids · Lab",
  description: "A flocking simulation. Each boid follows three rules: alignment, cohesion and separation.",
  path: "/lab/boids",
});

export default function BoidsPage() {
  return (
    <>
      <LabIntro kind="Simulation" title="Boids">
        <p>
          Boids are little agents that move like a flock of birds or a school of fish. Nobody leads. Each one only
          looks at its close neighbors and follows three rules.
        </p>
        <p>
          Alignment: head the same way. Cohesion: stay close. Separation: don&apos;t crowd. Move the sliders to see
          what each rule does.{" "}
          <a
            href="https://en.wikipedia.org/wiki/Boids"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fg underline decoration-line underline-offset-4 transition-colors hover:decoration-fg"
          >
            More on Wikipedia
          </a>
          .
        </p>
      </LabIntro>
      <BoidsSim />
    </>
  );
}
