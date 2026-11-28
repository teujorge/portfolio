import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "../_meta/seo";
import { experiments } from "./experiments";

export const metadata: Metadata = pageMetadata({
  title: "Lab",
  description: "Small things I build for fun: a flocking sim, snake, the Monty Hall problem, a chaos game fractal and a bubbles background.",
  path: "/lab",
});

export default function LabPage() {
  return (
    <>
      <header className="pt-6 pb-10 md:pt-10">
        <h1 className="font-display text-[clamp(40px,6.4vw,76px)] leading-none font-bold tracking-[-0.03em]">
          Lab
        </h1>
        <p className="mt-5 max-w-[50ch] text-lg text-mut">Small things I build for fun.</p>
      </header>

      <ul role="list" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {experiments.map((exp) => (
          <li key={exp.slug} className="flex">
            <Link
              href={`/lab/${exp.slug}`}
              prefetch={exp.prefetch}
              className="case w-full min-h-[200px]!"
              style={{ "--g": exp.accent } as React.CSSProperties}
            >
              <p className="font-mono text-[12.5px] text-mut">{exp.kind}</p>
              <h2 className="font-display text-[28px] leading-[1.1] font-bold tracking-[-0.015em]">{exp.title}</h2>
              <p className="max-w-[44ch] text-mut">{exp.description}</p>
              <span className="mt-auto pt-2 font-mono text-[13px] text-fg">
                Open <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
