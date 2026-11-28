import { Section } from "@/components/section";
import {
  Accordion,
  AccordionChevron,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { yearRange, type Education, type Experience as Job } from "@/content/profile";

const ROW = "border-b border-line py-[15px] last:border-b-0";
const GRID = "grid grid-cols-1 gap-x-5 gap-y-1 md:grid-cols-[150px_minmax(0,1fr)]";
const WHEN = "pt-0.5 font-mono text-[13.5px] text-mut tabular-nums";

/** "Clearwater, FL · On-site", or just "Remote" when the location already says so. */
function whereLine(job: Job): string {
  const mode = job.workMode === "remote" ? "Remote" : "On-site";
  return job.location.trim().toLowerCase() === mode.toLowerCase() ? mode : `${job.location} · ${mode}`;
}

export function Experience({ jobs, education }: { jobs: Job[]; education: Education[] }) {
  return (
    <Section id="experience" label="Experience">
      <Accordion type="single" collapsible asChild>
        <ol role="list">
          {jobs.map((j) => (
            <AccordionItem key={j.id} value={j.id} asChild>
              <li className={ROW}>
                <div className={`relative ${GRID}`}>
                  <span className={WHEN}>{yearRange(j.start, j.end)}</span>
                  <div className="min-w-0">
                    <AccordionHeader>
                      {/* The ::after covers the whole row, so a click anywhere on it toggles. */}
                      <AccordionTrigger className="flex w-full cursor-pointer items-start justify-between gap-3 after:absolute after:-inset-x-2 after:-inset-y-1.5 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-v">
                        <span>
                          <span className="font-semibold">{j.role}</span>, {j.company}
                        </span>
                        <AccordionChevron className="mt-1 size-4 text-mut transition-colors group-hover/accordion-trigger:text-fg" />
                      </AccordionTrigger>
                    </AccordionHeader>
                    <p className="text-[15px] text-mut">{j.summary}</p>
                  </div>
                </div>
                <AccordionContent className="pt-3 pb-1 md:pl-[170px]">
                  <ul role="list" className="list-disc space-y-1.5 pl-5 text-[15px] text-mut marker:text-[color-mix(in_srgb,var(--mut)_55%,transparent)]">
                    {j.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <p className="mt-3 font-mono text-[13px] text-mut">{whereLine(j)}</p>
                </AccordionContent>
              </li>
            </AccordionItem>
          ))}
          {education.map((e) => (
            <li key={e.id} className={`${ROW} ${GRID}`}>
              <span className={WHEN}>{String(e.end)}</span>
              <div>
                <h3 className="inline font-semibold">{e.degree ?? e.school}</h3>, {e.school}
                {e.minor && <p className="text-[15px] text-mut">Minor in {e.minor}.</p>}
              </div>
            </li>
          ))}
        </ol>
      </Accordion>
    </Section>
  );
}
