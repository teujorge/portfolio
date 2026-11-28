import type { Metadata } from "next";
import Link from "next/link";
import { Nav, type NavItem } from "@/components/nav";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist.",
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Lab", href: "/lab" },
];

export default function NotFound() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <i aria-hidden="true" className="glow -top-[120px] -left-[160px] size-[440px] bg-v" />
      <i
        aria-hidden="true"
        className="glow -right-[140px] bottom-[-80px] size-[380px] bg-c [opacity:calc(var(--glow)*.6)]"
        style={{ animationDelay: "-20s" }}
      />

      <div className="wrap z-10">
        <Nav logo="mj" logoHref="/" items={NAV} />
      </div>

      <main id="main" className="wrap z-10 pt-16 pb-24 md:pt-28">
        <p className="label">Error 404</p>
        <h1 className="mt-5 mb-5 font-display text-[clamp(44px,8vw,96px)] leading-none font-bold tracking-[-0.03em]">
          Nothing <span className="grad">here.</span>
        </h1>
        <p className="max-w-[46ch] text-lg text-mut">
          This page doesn&apos;t exist, or it moved. Head back home, or go play with something in the lab.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="btn">
            Back home
          </Link>
          <Link href="/lab" className="btn btn-ghost">
            Visit the lab
          </Link>
        </div>
      </main>
    </div>
  );
}
