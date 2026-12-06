/** Small hand-drawn icons for each service, in the same outlined style as the hero box. */
const paths: Record<string, React.ReactNode> = {
  "breakup-game-plan": (
    <>
      <path d="M6 10l9-3 10 3 9-3v23l-9 3-10-3-9 3z" className="fill-sun-light" />
      <path d="M15 7v23M25 10v23" />
      <path d="M10 16l3 2m-3 0l3-2M27 22c2-2 4 0 4-3" className="stroke-pink-dark" />
    </>
  ),
  "belongings-exchange": (
    <>
      <path d="M7 14l13-6 13 6v14l-13 6-13-6z" fill="#f2bc84" />
      <path d="M7 14l13 6 13-6M20 20v14" />
      <path d="M12 11.5l13 6" className="stroke-pink-dark" />
    </>
  ),
  "move-out-coordination": (
    <>
      <rect x="4" y="11" width="20" height="15" rx="2" className="fill-sun" />
      <path d="M24 15h6l5 6v5H24z" className="fill-teal-light" />
      <circle cx="11" cy="28" r="3" className="fill-white" />
      <circle cx="29" cy="28" r="3" className="fill-white" />
    </>
  ),
  "legal-connect": (
    <>
      <path d="M20 7v26M12 33h16M9 11h22" />
      <path d="M9 11l-5 10h10zM31 11l-5 10h10z" className="fill-plum-light" />
    </>
  ),
  "clean-break-admin": (
    <>
      <circle cx="11" cy="28" r="4" className="fill-pink-light" />
      <circle cx="23" cy="30" r="4" className="fill-pink-light" />
      <path d="M14 25L30 8M20 27L13 9" />
      <path d="M28 18h6M28 23h4" className="stroke-teal-dark" strokeDasharray="2 3" />
    </>
  ),
  "communication-buffer": (
    <>
      <path d="M5 9h18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H13l-5 4v-4H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z" className="fill-white" />
      <path d="M27 15h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2v4l-5-4h-6a2 2 0 0 1-2-2v-1" className="fill-pink-light" />
    </>
  ),
};

export function ServiceIcon({ slug, className = "h-10 w-10" }: { slug: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={`${className} stroke-ink`}
      fill="none"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {paths[slug]}
    </svg>
  );
}
