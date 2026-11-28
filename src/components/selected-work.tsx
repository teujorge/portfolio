import { Section } from "@/components/section";
import { displayUrl, type CaseStudy } from "@/content/profile";

export function SelectedWork({ items }: { items: CaseStudy[] }) {
  return (
    <Section id="work" label="Selected work">
      <ul role="list" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <li
            key={item.id}
            className={`case ${item.href ? "case-link group" : ""}`}
            style={{ "--g": item.accent } as React.CSSProperties}
          >
            <p className="font-mono text-[12.5px] text-mut">{item.kind}</p>
            <h3 className="font-display text-[28px] leading-[1.1] font-bold tracking-[-0.015em]">
              {item.href ? (
                // One real link; its ::after stretches over the whole card.
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.title}, open ${displayUrl(item.href)}`}
                  className="after:absolute after:inset-0 after:z-10 after:rounded-[16px] focus-visible:outline-none"
                >
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </h3>
            <p className="max-w-[44ch] text-mut">{item.summary}</p>
            <ul role="list" aria-label="Built with" className="mt-auto flex flex-wrap gap-1.5 pt-2">
              {item.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-md border border-line bg-[color-mix(in_srgb,var(--bg)_60%,transparent)] px-2 py-0.5 font-mono text-xs transition-colors duration-300"
                >
                  {tag}
                </li>
              ))}
            </ul>
            {item.href && (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="case-arrow absolute top-5 right-5 size-5 text-mut transition-[transform,color] duration-200 ease-out group-hover:text-fg"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
