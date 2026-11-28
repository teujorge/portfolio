import { Earth } from "@/components/earth";
import { Nav, type NavItem } from "@/components/nav";
import { profile } from "@/content/profile";

const NAV: NavItem[] = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Stack", href: "#stack", optional: true },
  { label: "Contact", href: "#contact", optional: true },
];

export function Hero() {
  const { hero, links, cities, name } = profile;

  return (
    <header id="top" className="relative overflow-hidden">
      <i
        aria-hidden="true"
        className="glow -right-[200px] top-[420px] size-[520px] bg-v md:-right-20 md:top-[60px]"
        style={{ "--drift": "52s" } as React.CSSProperties}
      />
      <i
        aria-hidden="true"
        className="glow right-[220px] top-[380px] hidden size-[360px] bg-c [opacity:calc(var(--glow)*.55)] md:block"
        style={{ "--drift": "64s", animationDelay: "-20s" } as React.CSSProperties}
      />
      {/* Fades the glows into the page below. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[140px] bg-linear-to-b from-transparent to-bg"
      />

      <div className="wrap z-10">
        <Nav logo="mj" items={NAV} />

        <div className="grid grid-cols-1 items-center gap-x-10 gap-y-6 pt-6 pb-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:pt-11 md:pb-[76px]">
          <div>
            <p className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5 font-mono text-[13px] text-mut">
              {hero.eyebrow.map((item, i) => (
                <span key={item} className="inline-flex items-center gap-[18px]">
                  {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-[color-mix(in_srgb,var(--mut)_60%,transparent)]" />}
                  {item}
                </span>
              ))}
            </p>
            <h1 className="mt-[22px] mb-5 font-display text-[clamp(40px,6.4vw,76px)] leading-none font-bold tracking-[-0.03em]">
              {hero.headline} <span className="grad">{hero.headlineAccent}</span>
            </h1>
            <p className="max-w-[50ch] text-lg text-mut">
              <b className="font-medium text-fg">{hero.ledeLead}</b> {hero.lede}
            </p>
            <div className="mt-[30px] flex flex-wrap gap-2.5">
              <a className="btn" href={links.resume}>
                Resume (PDF)
              </a>
              <a className="btn btn-ghost" href="#contact">
                Get in touch
              </a>
            </div>
          </div>

          <Earth
            cities={cities}
            note={hero.earthNote}
            label={`Globe tracing the cities ${name} has lived in`}
            className="max-w-[340px] justify-self-center md:max-w-[460px]"
          />
        </div>
      </div>
    </header>
  );
}
