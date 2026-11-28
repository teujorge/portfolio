import Link from "next/link";
import { AnimateIcon } from "@animate-ui/react/icons";
import { ArrowRight } from "@/components/animate-ui/icons/arrow-right";
import { Boids } from "@/components/boids";
import type { Profile } from "@/content/profile";

/** Full-bleed strip with a live flock behind it, linking to /lab. */
export function LabTeaser({ lab }: Pick<Profile, "lab">) {
  return (
    <section id="lab" aria-labelledby="lab-title" className="relative overflow-hidden border-t border-line">
      <Boids />
      <div className="wrap flex flex-col items-start gap-2 py-14">
        <p className="label">Lab</p>
        <h2 id="lab-title" className="font-display text-[clamp(28px,4vw,40px)] leading-[1.1] font-bold tracking-[-0.02em]">
          {lab.headline}
        </h2>
        <p className="max-w-[46ch] text-mut">{lab.lede}</p>
        {/* The arrow nudges right on hover (fine pointers only, off with reduced motion). */}
        <AnimateIcon animateOnHover asChild>
          <Link href="/lab" className="btn btn-ghost mt-4">
            Open the lab <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </AnimateIcon>
      </div>
    </section>
  );
}
