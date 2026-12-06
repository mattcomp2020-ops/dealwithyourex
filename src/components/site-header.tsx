import Link from "next/link";
import { Suspense } from "react";
import { getSession, isAdmin, isStaff } from "@/lib/auth";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

const navLinks = [
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink px-4 py-2 text-center text-xs font-semibold text-sun sm:text-sm">
        Serving clients anywhere in the US. Replies within one business day.{" "}
        <Link href="/services" className="underline decoration-2 underline-offset-2 hover:text-cream">
          See services
        </Link>
      </div>
      <div className="border-b-2 border-ink bg-cream/95 backdrop-blur">
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-bold md:flex">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="underline-offset-4 decoration-pink decoration-[3px] hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
        {/* The session is read per request, so this part streams in after the static shell. */}
        <Suspense fallback={<HeaderActionsView signedIn={false} />}>
          <HeaderActions />
        </Suspense>
      </div>
      </div>
    </header>
  );
}

async function HeaderActions() {
  const session = await getSession();
  return <HeaderActionsView signedIn={Boolean(session)} admin={isAdmin(session)} staff={isStaff(session)} />;
}

function HeaderActionsView({ signedIn, admin = false, staff = false }: { signedIn: boolean; admin?: boolean; staff?: boolean }) {
  return (
    <>
      <div className="hidden items-center gap-3 md:flex">
        {signedIn ? (
          <>
            {admin ? (
              <Link href="/admin" className="text-sm font-bold underline-offset-4 decoration-pink decoration-[3px] hover:underline">
                Owner view
              </Link>
            ) : (
              staff && (
                <Link href="/staff/playbook" className="text-sm font-bold underline-offset-4 decoration-pink decoration-[3px] hover:underline">
                  Staff area
                </Link>
              )
            )}
            <Link href="/dashboard" className="btn-dark py-2.5">
              My dashboard
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className="text-sm font-bold underline-offset-4 decoration-pink decoration-[3px] hover:underline">
              Log in
            </Link>
            <Link href="/signup" className="btn-primary py-2.5">
              Get started
            </Link>
          </>
        )}
      </div>
      <MobileNav links={navLinks} signedIn={signedIn} />
    </>
  );
}
