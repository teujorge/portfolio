import { ThemeToggle } from "@/components/theme-toggle";

export type NavItem = {
  label: string;
  href: string;
  /** Hidden on the narrowest screens to keep the nav on one line. */
  optional?: boolean;
};

type NavProps = {
  logo: string;
  items: NavItem[];
  /** Where the logo points. Defaults to the top of the current page. */
  logoHref?: string;
};

export function Nav({ logo, items, logoHref = "#top" }: NavProps) {
  return (
    <nav aria-label="Main" className="flex flex-wrap items-center gap-x-[22px] gap-y-1.5 py-[22px] text-[14.5px]">
      <a href={logoHref} className="mr-auto font-display text-xl font-bold tracking-tight">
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
