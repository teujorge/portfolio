import type { Metadata } from "next";
import { LabIntro } from "../_components/lab-intro";
import { pageMetadata } from "../../_meta/seo";
import { BubblesLab } from "./bubbles-lab";

export const metadata: Metadata = pageMetadata({
  title: "Bubbles background · Lab",
  description: "bubbles-bg, a soft drifting background for React that I published on npm. Tune it live.",
  path: "/lab/bubbles",
});

export default function BubblesPage() {
  return (
    <>
      <LabIntro kind="npm package" title="Bubbles background">
        <p>
          A soft, drifting background for React that I published on npm. Colored circles float up the screen under a
          heavy blur. Move the sliders to change it.{" "}
          <a
            href="https://www.npmjs.com/package/bubbles-bg"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fg underline decoration-line underline-offset-4 transition-colors hover:decoration-fg"
          >
            bubbles-bg on npm
          </a>
          .
        </p>
      </LabIntro>
      <BubblesLab />
    </>
  );
}
