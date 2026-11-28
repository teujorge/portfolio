import { Earth } from "@/components/earth";
import { Section } from "@/components/section";
import type { Profile } from "@/content/profile";

/** The earth in its own section, used when the hero shows the flock instead. */
export function Places({ places, cities, name }: Pick<Profile, "places" | "cities" | "name">) {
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
          cities={cities}
          label={`Globe tracing the cities ${name} has lived in`}
          className="max-w-[340px] justify-self-center md:max-w-[420px]"
        />
      </div>
    </Section>
  );
}
