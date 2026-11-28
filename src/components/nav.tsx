import { ThemeToggle } from "@/components/theme-toggle";

export type NavItem = {
  label: string;
  href: string;
  /** Hidden on the narrowest screens to keep the nav on one line. */
  optional?: boolean;
};

export function Nav({ logo, items }: { logo: string; items: NavItem[] }) {
  return (
    <nav aria-label="Main" className="flex flex-wrap items-center gap-x-[22px] gap-y-1.5 py-[22px] text-[14.5px]">
      <a href="#top" className="mr-auto font-display text-xl font-bold tracking-tight">
        {logo}
      </a>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className={`py-1 text-mut transition-colors duration-200 hover:text-fg ${item.optional ? "max-sm:hidden" : ""}`}
        >
          {item.label}
        </a>
      ))}
      <ThemeToggle />
    </nav>
  );
}
