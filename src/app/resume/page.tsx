import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { displayUrl, monthRange, onResume, profile, publicLinks } from "@/content/profile";
import { pageMetadata } from "../_meta/seo";
import { ResumeRoot } from "./resume-root";
import "./resume.css";

/**
 * Static Geist files (one per weight) rather than the site's variable font: Chromium on Linux
 * spaces some letters oddly when it prints the variable font, and CI prints the committed PDF.
 */
const resumeFont = localFont({
  src: [
    { path: "../../../node_modules/geist/dist/fonts/geist-sans/Geist-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../../node_modules/geist/dist/fonts/geist-sans/Geist-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../../node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../../../node_modules/geist/dist/fonts/geist-sans/Geist-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-resume",
  display: "block",
});

export const metadata: Metadata = pageMetadata({
  title: "Resume",
  description: `Resume of ${profile.name}, ${profile.title}. Experience, projects, education and skills.`,
  path: "/resume",
});

/**
 * The sheet is one column of real text in reading order (name, contact, summary, experience,
 * projects, education, skills) with plain section headings, so resume parsers read it cleanly.
 * The look comes from CSS only.
 */
export default function ResumePage() {
  const { name, title, location, email, links, summary } = profile;
  const experience = onResume(profile.experience);
  const projects = onResume(profile.projects);
  const education = onResume(profile.education);
  const skills = onResume(profile.skills);

  return (
    <div className={`rs-screen ${resumeFont.variable}`}>
      <ResumeRoot />
      <nav className="rs-bar" aria-label="Resume actions">
        <Link href="/" className="rs-back">
          <span aria-hidden="true">←</span> Back to site
        </Link>
        <a href={links.resume} download className="rs-download">
          Download PDF
        </a>
      </nav>

      <main className="rs-page">
        <header className="rs-head">
          <div>
            <h1>{name}</h1>
            <p className="rs-title">{title}</p>
          </div>
          <address className="rs-contact">
            <p>
              <span>{location}</span>
              <a href={`mailto:${email}`}>{email}</a>
              <a href={links.site}>{displayUrl(links.site)}</a>
            </p>
            <p>
              <a href={links.github}>{displayUrl(links.github)}</a>
              <a href={links.linkedin}>{displayUrl(links.linkedin)}</a>
            </p>
          </address>
        </header>

        <section aria-labelledby="rs-summary">
          <h2 id="rs-summary">Summary</h2>
          <p className="rs-summary">{summary}</p>
        </section>

        <section aria-labelledby="rs-experience">
          <h2 id="rs-experience">Experience</h2>
          {experience.map((job) => (
            <article key={job.id} className="rs-item">
              <div className="rs-row">
                <h3>
                  {job.role}
                  <span className="rs-org">, {job.company}</span>
                  <span className="rs-loc"> · {job.location}</span>
                </h3>
                <p className="rs-date">{monthRange(job.start, job.end)}</p>
              </div>
              <ul>
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section aria-labelledby="rs-projects">
          <h2 id="rs-projects">Projects</h2>
          {projects.map((project) => (
            <article key={project.id} className="rs-item">
              <div className="rs-row">
                <h3>
                  {project.name}
                  <span className="rs-loc"> · {project.stack.join(", ")}</span>
                </h3>
                {publicLinks(project.links).length > 0 && (
                  <p className="rs-links">
                    {publicLinks(project.links).map((l) => (
                      <a key={l.href} href={l.href}>
                        {l.label}
                      </a>
                    ))}
                  </p>
                )}
              </div>
              <p>{project.description}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="rs-education">
          <h2 id="rs-education">Education</h2>
          {education.map((e) => (
            <div key={e.id} className="rs-row">
              <h3>
                {e.school}
                <span className="rs-loc">
                  {e.degree ? ` · ${e.degree}` : ""}
                  {e.minor ? `, minor in ${e.minor}` : ""} · {e.location}
                </span>
              </h3>
              <p className="rs-date">{e.end}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="rs-skills">
          <h2 id="rs-skills">Skills</h2>
          <ul className="rs-skills">
            {skills.map((group) => (
              <li key={group.id}>
                <strong>{group.label}:</strong> <span>{group.items.join(", ")}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
