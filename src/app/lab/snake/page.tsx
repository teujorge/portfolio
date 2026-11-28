import type { Metadata } from "next";
import { LabIntro } from "../_components/lab-intro";
import { pageMetadata } from "../../_meta/seo";
import { SnakeGame } from "./snake-game";

export const metadata: Metadata = pageMetadata({
  title: "Snake · Lab",
  description: "The classic snake game. Play with the arrow keys, WASD, or swipe on a phone.",
  path: "/lab/snake",
});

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
