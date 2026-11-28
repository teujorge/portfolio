import { Boids } from "@/components/boids";
import { Earth } from "@/components/earth";
import { Nav, type NavItem } from "@/components/nav";
import { profile } from "@/content/profile";

export type HeroVisual = "earth" | "boids";

const NAV: NavItem[] = [
  { label: "Work", href: "#work" },
  { label: "Experience", href: "#experience" },
  { label: "Stack", href: "#stack", optional: true },
  { label: "Lab", href: "/lab" },
  { label: "Contact", href: "#contact", optional: true },
];

/**
 * "earth": globe on the right, a very faint flock behind everything.
 * "boids": a stronger flock fills the hero, the globe moves to its own section.
 */
export function Hero({ visual = "earth" }: { visual?: HeroVisual }) {
  const { hero, links, cities, name } = profile;
  const earth = visual === "earth";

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
      {earth ? <Boids count={50} opacity={0.09} /> : <Boids count={110} opacity={0.3} />}
      {/* Fades the glows into the page below. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[140px] bg-linear-to-b from-transparent to-bg"
      />

      <div className="wrap z-10">
        <Nav logo="mj" items={NAV} />

        <div
          className={`grid grid-cols-1 items-center gap-x-10 gap-y-6 pt-6 pb-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:pt-11 md:pb-[76px] ${earth ? "" : "md:min-h-[460px]"}`}
        >
          <div>
            <p className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5 font-mono text-[13px] text-mut">
              {hero.eyebrow.map((item) => (
                <span key={item}>{item}</span>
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

          {earth && (
            <Earth
              cities={cities}
              note={hero.earthNote}
              label={`Globe tracing the cities ${name} has lived in`}
              className="max-w-[340px] justify-self-center md:max-w-[460px]"
            />
          )}
        </div>
      </div>
    </header>
  );
}
