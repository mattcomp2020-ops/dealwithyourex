/** Small shared pieces for the case-file pages. */

export function Notice({ tone = "info", children }: { tone?: "info" | "good" | "bad" | "warn"; children: React.ReactNode }) {
  const styles = {
    info: "border-ink/15 bg-white",
    good: "border-teal/40 bg-teal-light",
    bad: "border-pink/50 bg-pink-light",
    warn: "border-sun bg-sun-light",
  }[tone];
  return <div role={tone === "bad" ? "alert" : "status"} className={`rounded-2xl border-2 px-5 py-3.5 text-sm ${styles}`}>{children}</div>;
}

export function FlashFromParams({ params, messages }: { params: Record<string, string | undefined>; messages: Record<string, string> }) {
  if (params.error) return <Notice tone="bad">{params.error}</Notice>;
  const key = Object.keys(messages).find((k) => params[k]);
  return key ? <Notice tone="good">{messages[key]}</Notice> : null;
}

export function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${className}`}>{children}</span>;
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <h2 className="font-display text-2xl font-extrabold">{children}</h2>
      {aside}
    </div>
  );
}

export const smallBtn =
  "rounded-full border-2 border-ink/20 bg-white px-3 py-1 text-xs font-bold hover:border-ink disabled:opacity-50";
