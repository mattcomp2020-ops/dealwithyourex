import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t-2 border-ink bg-plum text-cream">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo inverted />
          <p className="mt-4 text-sm leading-relaxed text-cream/75">
            Breakup logistics for people anywhere in the US: belongings, move-outs, shared accounts and the
            messages in between, all handled and written down.
          </p>
        </div>
        <FooterCol
          title="Services"
          links={[
            { href: "/services#move-out-coordination", label: "The Clean Getaway" },
            { href: "/services#belongings-exchange", label: "The Stuff Swap" },
            { href: "/services#legal-connect", label: "Lawyer Up" },
            { href: "/services", label: "All services" },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { href: "/how-it-works", label: "How it works" },
            { href: "/faq", label: "FAQ" },
            { href: "/about", label: "About us" },
            { href: "/contact", label: "Contact" },
          ]}
        />
        <FooterCol
          title="Account"
          links={[
            { href: "/login", label: "Log in" },
            { href: "/signup", label: "Create account" },
            { href: "/dashboard", label: "Dashboard" },
          ]}
        />
      </div>
      <div className="border-t border-cream/15">
        <div className="container-x flex flex-col gap-3 py-6 text-xs leading-relaxed text-cream/65 md:flex-row md:items-start md:justify-between">
          <p className="max-w-3xl">
            Deal With Your Ex is not a law firm and does not provide legal advice. Legal services are provided by
            independent licensed attorneys. If you are in danger, call 911. For confidential support, contact the
            National Domestic Violence Hotline at{" "}
            <a href="tel:18007997233" className="font-semibold text-cream underline">1-800-799-7233</a>.
          </p>
          <div className="flex shrink-0 gap-4">
            <Link href="/terms" className="hover:text-cream">Terms</Link>
            <Link href="/privacy" className="hover:text-cream">Privacy</Link>
            <span>© <CopyrightYear /> Deal With Your Ex</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="font-display text-lg font-bold text-sun">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-cream hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CopyrightYear() {
  return <>{new Date().getFullYear()}</>;
}
