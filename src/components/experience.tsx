import { Section } from "@/components/section";
import { yearRange, type Education, type Experience as Job } from "@/content/profile";

type Row = { key: string; when: string; title: string; org: string; note: string };

export function Experience({ jobs, education }: { jobs: Job[]; education: Education[] }) {
  const rows: Row[] = [
    ...jobs.map((j) => ({
      key: j.id,
      when: yearRange(j.start, j.end),
      title: j.role,
      org: j.company,
      note: j.summary,
    })),
    ...education.map((e) => ({
      key: e.id,
      when: String(e.end),
      title: e.degree ?? e.school,
      org: e.school,
      note: e.minor ? `Minor in ${e.minor}.` : "",
    })),
  ];

  return (
    <Section id="experience" label="Experience">
      <ol role="list">
        {rows.map((r) => (
          <li
            key={r.key}
            className="grid grid-cols-1 gap-x-5 gap-y-1 border-b border-line py-[15px] last:border-b-0 md:grid-cols-[150px_minmax(0,1fr)]"
          >
            <span className="pt-0.5 font-mono text-[13.5px] text-mut tabular-nums">{r.when}</span>
            <div>
              <h3 className="inline font-semibold">{r.title}</h3>, {r.org}
              {r.note && <p className="text-[15px] text-mut">{r.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
