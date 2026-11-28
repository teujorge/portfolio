import { Section } from "@/components/section";
import type { SkillGroup } from "@/content/profile";

export function Stack({ groups }: { groups: SkillGroup[] }) {
  return (
    <Section id="stack" label="Stack">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-7 gap-y-[22px]">
        {groups.map((g) => (
          <div key={g.id}>
            <h3 className="mb-1.5 font-display text-[19px] font-bold">{g.label}</h3>
            <p className="text-[15px] text-mut">{g.summary}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
