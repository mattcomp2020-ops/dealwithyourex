"use client";

import Link from "next/link";
import { useState } from "react";

export function MobileNav({
  links,
  signedIn,
}: {
  links: { href: string; label: string }[];
  signedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="rounded-xl border-2 border-ink bg-white p-2 text-ink"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full border-b-2 border-ink bg-cream px-4 pb-6 pt-2">
          <nav className="flex flex-col">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={close} className="border-b-2 border-ink/10 py-3.5 font-display text-xl font-bold">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex gap-3">
            {signedIn ? (
              <Link href="/dashboard" onClick={close} className="btn-dark flex-1">
                My dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" onClick={close} className="btn-outline flex-1">
                  Log in
                </Link>
                <Link href="/signup" onClick={close} className="btn-primary flex-1">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
