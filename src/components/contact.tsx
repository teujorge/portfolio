import { CopyButton } from "@/components/copy-button";
import { displayUrl, type Profile } from "@/content/profile";

type ContactProps = Pick<Profile, "name" | "email" | "links" | "contact">;

export function Contact({ name, email, links, contact }: ContactProps) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line">
      <i
        aria-hidden="true"
        className="glow -bottom-[260px] -left-[140px] size-[420px] bg-v"
        style={{ "--drift": "58s", animationDelay: "-12s" } as React.CSSProperties}
      />
      <div className="wrap pt-16 pb-11">
        <h2
          id="contact-title"
          className="font-display text-[clamp(34px,5.6vw,64px)] leading-none font-bold tracking-[-0.03em]"
        >
          {contact.headline} <span className="grad">{contact.headlineAccent}</span>
        </h2>

        <div className="mt-[18px] flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="font-mono text-[clamp(15px,2.4vw,20px)] [overflow-wrap:anywhere] select-all">{email}</p>
          <CopyButton value={email} />
        </div>

        <div className="mt-[30px] flex flex-wrap gap-2.5">
          <a className="btn" href={links.resume}>
            Resume (PDF)
          </a>
          <a className="btn btn-ghost" href={links.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a className="btn btn-ghost" href={links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </div>

        <footer className="mt-11 flex flex-wrap justify-between gap-x-6 gap-y-2 font-mono text-[13px] text-mut">
          <a className="transition-colors hover:text-fg" href={links.github} target="_blank" rel="noopener noreferrer">
            {displayUrl(links.github)}
          </a>
          <a className="transition-colors hover:text-fg" href={links.linkedin} target="_blank" rel="noopener noreferrer">
            {displayUrl(links.linkedin)}
          </a>
          <span>© {name}</span>
        </footer>
      </div>
    </section>
  );
}
