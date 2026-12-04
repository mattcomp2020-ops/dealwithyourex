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
        className="rounded-lg p-2 text-ink hover:bg-sand"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-line bg-cream px-5 pb-6 pt-2 shadow-lg">
          <nav className="flex flex-col">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={close} className="border-b border-line/60 py-3 font-medium">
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
