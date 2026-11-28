import { Contact } from "@/components/contact";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { SelectedWork } from "@/components/selected-work";
import { Stack } from "@/components/stack";
import { profile, stackGroups } from "@/content/profile";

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
          <SelectedWork items={profile.caseStudies} />
          <Experience jobs={profile.experience} education={profile.education} />
          <Stack groups={stackGroups(profile)} />
        </div>
        <Contact name={profile.name} email={profile.email} links={profile.links} contact={profile.contact} />
      </main>
    </>
  );
}
