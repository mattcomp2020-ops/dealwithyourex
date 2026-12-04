const items = [
  "Moving out",
  "Getting your hoodie back",
  "Splitting the lease",
  "Cancelling the shared Spotify",
  "Finding the right lawyer",
  "Changing the Wi-Fi password",
  "Who gets the air fryer?",
  "Never seeing them again",
];

export function Marquee() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-8 whitespace-nowrap">
          <span>{t}</span>
          <span className="text-pink" aria-hidden="true">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-plum py-4 font-display text-lg font-bold text-sun sm:text-xl">
      <div className="flex w-max motion-safe:animate-marquee">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
