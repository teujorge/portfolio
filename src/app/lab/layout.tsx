import { Nav, type NavItem } from "@/components/nav";

const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Lab", href: "/lab" },
];

export default function LabLayout({ children }: LayoutProps<"/lab">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-fg px-3 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="wrap">
        <Nav logo="mj" logoHref="/" items={NAV} />
      </div>
      <main id="main" className="wrap pb-20">
        {children}
      </main>
    </>
  );
}
