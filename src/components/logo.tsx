import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="37" height="37" rx="11" className="fill-sun stroke-ink" strokeWidth="3" />
      <path
        d="M20 31.5s-10.5-6.3-10.5-13.4a5.6 5.6 0 0 1 10.5-2.8 5.6 5.6 0 0 1 10.5 2.8c0 7.1-10.5 13.4-10.5 13.4z"
        className="fill-pink stroke-ink"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M20 15.3l-2.2 4.4 3.4 3-2.4 4.2 1.2 4.6" className="stroke-ink" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Deal With Your Ex home">
      <LogoMark />
      <span className={`font-display text-xl font-extrabold tracking-tight ${inverted ? "text-cream" : "text-ink"}`}>
        Deal With Your <span className={inverted ? "text-pink" : "text-pink-dark"}>Ex</span>
      </span>
    </Link>
  );
}
