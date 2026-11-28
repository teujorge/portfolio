import { Earth } from "@/components/earth";
import { Section } from "@/components/section";
import type { Profile, RouteStop } from "@/content/profile";

type PlacesProps = Pick<Profile, "places" | "name"> & { stops: RouteStop[] };

/** The earth in its own section, used when the hero shows the flock instead. */
export function Places({ places, stops, name }: PlacesProps) {
  return (
    <Section id="places" label={places.label}>
      <div className="grid grid-cols-1 items-center gap-x-10 gap-y-6 md:grid-cols-2">
        <div>
          <h3 className="font-display text-[clamp(28px,4vw,40px)] leading-[1.1] font-bold tracking-[-0.02em]">
            {places.headline}
          </h3>
          <p className="mt-3 max-w-[40ch] text-mut">{places.lede}</p>
        </div>
        <Earth
          stops={stops}
          label={`Globe tracing the cities ${name} has lived and worked in`}
          className="max-w-[340px] justify-self-center md:max-w-[420px]"
        />
      </div>
    </Section>
  );
}
