import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { Hero, type HeroVisual } from "@/components/hero";
import { LabTeaser } from "@/components/lab-teaser";
import { Places } from "@/components/places";
import { SelectedWork } from "@/components/selected-work";
import { Stack } from "@/components/stack";
import { onSite, profile, routeStops, stackGroups } from "@/content/profile";

/**
 * What the hero shows. "earth" keeps the globe up top.
 * "boids" puts the flock in the hero and moves the globe to a "Where I've lived" section.
 */
const HERO_VISUAL = "earth" as HeroVisual;

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-fg px-3 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Hero visual={HERO_VISUAL} />
      <main id="main">
        <div className="wrap">
          <SelectedWork items={profile.caseStudies.filter((c) => c.featured)} />
          <Experience jobs={onSite(profile.experience)} education={onSite(profile.education)} />
          <Stack groups={stackGroups(profile)} />
          {HERO_VISUAL === "boids" && <Places places={profile.places} stops={routeStops(profile)} name={profile.name} />}
        </div>
        <LabTeaser lab={profile.lab} />
        <Contact name={profile.name} email={profile.email} links={profile.links} contact={profile.contact} />
      </main>
    </>
  );
}
