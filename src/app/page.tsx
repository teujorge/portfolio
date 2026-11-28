import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { LabTeaser } from "@/components/lab-teaser";
import { SelectedWork } from "@/components/selected-work";
import { Stack } from "@/components/stack";
import { onSite, profile, stackGroups } from "@/content/profile";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-fg px-3 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Hero />
      <main id="main">
        <div className="wrap">
          <SelectedWork items={profile.caseStudies.filter((c) => c.featured)} />
          <Experience jobs={onSite(profile.experience)} education={onSite(profile.education)} />
          <Stack groups={stackGroups(profile)} />
        </div>
        <LabTeaser lab={profile.lab} />
        <Contact name={profile.name} email={profile.email} links={profile.links} contact={profile.contact} />
      </main>
    </>
  );
}
