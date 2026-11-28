type SectionProps = {
  id: string;
  label: string;
  children: React.ReactNode;
};

/** A titled block in the main column with the hairline divider on top. */
export function Section({ id, label, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-label`} className="border-t border-line py-[52px]">
      <h2 id={`${id}-label`} className="label mb-[22px]">
        {label}
      </h2>
      {children}
    </section>
  );
}
