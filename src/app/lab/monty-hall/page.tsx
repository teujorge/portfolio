import type { Metadata } from "next";
import { LabIntro } from "../_components/lab-intro";
import { pageMetadata } from "../../_meta/seo";
import { MontyHallSim } from "./monty-hall-sim";

export const metadata: Metadata = pageMetadata({
  title: "Monty Hall · Lab",
  description: "Simulate thousands of Monty Hall games and see why switching doors wins about two thirds of the time.",
  path: "/lab/monty-hall",
});

export default function MontyHallPage() {
  return (
    <>
      <LabIntro kind="Probability" title="Monty Hall">
        <p>
          You&apos;re on a game show with three doors. One has a car, the other two have goats. You pick a door. The
          host, who knows where the car is, opens another door and shows you a goat. Then he asks if you want to
          switch.
        </p>
        <p>Most people say it doesn&apos;t matter. Run a few thousand games and see.</p>
      </LabIntro>
      <MontyHallSim />
    </>
  );
}
