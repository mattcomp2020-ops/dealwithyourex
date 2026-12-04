import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Deal With Your Ex home">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-ink" />
        <path
          d="M10 16c0-3.3 2.7-6 6-6 1.4 0 2.7.5 3.7 1.3M22 16c0 3.3-2.7 6-6 6-1.4 0-2.7-.5-3.7-1.3"
          className="stroke-cream"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="21.5" cy="10.5" r="2.5" className="fill-ember" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight">
        Deal With Your <span className="text-ember">Ex</span>
      </span>
    </Link>
  );
}
