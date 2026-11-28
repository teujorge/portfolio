import Link from "next/link";

type LabIntroProps = {
  kind: string;
  title: string;
  children: React.ReactNode;
};

/** Heading block at the top of each experiment page. */
export function LabIntro({ kind, title, children }: LabIntroProps) {
  return (
    <header className="pt-6 pb-8 md:pt-10">
      <Link
        href="/lab"
        className="inline-flex items-center gap-1.5 font-mono text-[13px] text-mut transition-colors duration-200 hover:text-fg"
      >
        <span aria-hidden="true">←</span> All experiments
      </Link>
      <p className="label mt-8">{kind}</p>
      <h1 className="mt-2 font-display text-[clamp(36px,5.6vw,60px)] leading-none font-bold tracking-[-0.03em]">
        {title}
      </h1>
      <div className="mt-5 max-w-[62ch] space-y-3 text-mut">{children}</div>
    </header>
  );
}
