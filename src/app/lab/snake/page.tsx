import type { Metadata } from "next";
import { LabIntro } from "../_components/lab-intro";
import { labTitle } from "../experiments";
import { SnakeGame } from "./snake-game";

export const metadata: Metadata = {
  title: labTitle("Snake"),
  description: "The classic snake game. Play with the arrow keys, WASD, or swipe on a phone.",
};

export default function SnakePage() {
  return (
    <>
      <LabIntro kind="Game" title="Snake">
        <p>The classic. Eat the dots, grow longer, and don&apos;t hit the walls or your own tail.</p>
      </LabIntro>
      <SnakeGame />
    </>
  );
}
