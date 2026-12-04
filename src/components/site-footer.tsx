import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-sand/60">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Breakups are hard. The logistics don&apos;t have to be. Calm, discreet help for every
            practical part of moving on.
          </p>
        </div>
        <FooterCol
          title="Services"
          links={[
            { href: "/services#move-out-coordination", label: "Move-out coordination" },
            { href: "/services#belongings-exchange", label: "Belongings exchange" },
            { href: "/services#legal-connect", label: "Legal connect" },
            { href: "/services", label: "All services" },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { href: "/how-it-works", label: "How it works" },
            { href: "/faq", label: "FAQ" },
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
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-3 py-6 text-xs leading-relaxed text-muted md:flex-row md:items-start md:justify-between">
          <p className="max-w-3xl">
            Deal With Your Ex is not a law firm and does not provide legal advice. Legal services are
            provided by independent licensed attorneys. If you are in danger, call 911. For
            confidential support, contact the National Domestic Violence Hotline at{" "}
            <a href="tel:18007997233" className="underline">1-800-799-7233</a>.
          </p>
          <div className="flex shrink-0 gap-4">
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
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
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm text-muted">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-ink">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
