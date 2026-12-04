import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

const navLinks = [
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-cream/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        {/* The session is read per request, so this part streams in after the static shell. */}
        <Suspense fallback={<HeaderActionsView signedIn={false} />}>
          <HeaderActions />
        </Suspense>
      </div>
    </header>
  );
}

async function HeaderActions() {
  const session = await getSession();
  return <HeaderActionsView signedIn={Boolean(session)} />;
}

function HeaderActionsView({ signedIn }: { signedIn: boolean }) {
  return (
    <>
      <div className="hidden items-center gap-3 md:flex">
        {signedIn ? (
          <Link href="/dashboard" className="btn-dark">
            My dashboard
          </Link>
        ) : (
          <>
            <Link href="/login" className="text-sm font-semibold text-ink hover:text-ember">
              Log in
            </Link>
            <Link href="/signup" className="btn-primary">
              Get started
            </Link>
          </>
        )}
      </div>
      <MobileNav links={navLinks} signedIn={signedIn} />
    </>
  );
}
