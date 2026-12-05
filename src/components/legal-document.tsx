import type { LegalBlock, LegalDoc } from "@/content/types";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Renders **bold**, email addresses and https links inside a line of legal text. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|[\w.+-]+@[\w-]+\.[a-z]{2,}|https:\/\/[^\s,;)]+[^\s,;).])/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={i} className="font-bold text-ink">{p.slice(2, -2)}</strong>;
        if (/^[\w.+-]+@[\w-]+\.[a-z]{2,}$/.test(p)) return <a key={i} href={`mailto:${p}`} className="font-semibold text-pink-dark underline underline-offset-2">{p}</a>;
        if (p.startsWith("https://")) return <a key={i} href={p} className="font-semibold text-pink-dark underline underline-offset-2">{p.replace("https://", "")}</a>;
        return p;
      })}
    </>
  );
}

/** Groups consecutive bullets into one list. */
function group(blocks: LegalBlock[]) {
  const out: (LegalBlock | { t: "ul"; items: string[] })[] = [];
  for (const b of blocks) {
    const last = out.at(-1);
    if (b.t === "li") {
      if (last && last.t === "ul") last.items.push(b.s);
      else out.push({ t: "ul", items: [b.s] });
    } else out.push(b);
  }
  return out;
}

export function LegalDocument({ doc, intro }: { doc: LegalDoc; intro?: React.ReactNode }) {
  const sections = doc.blocks.filter((b) => b.t === "h2");
  return (
    <section className="container-x pb-8">
      <div className="max-w-3xl">
      <div className="card p-6 text-sm sm:p-8">
        <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="font-bold">Effective</dt>
          <dd className="text-muted">{doc.effective}</dd>
          <dt className="font-bold">Company</dt>
          <dd className="text-muted">Deal With Your Ex, LLC</dd>
          <dt className="font-bold">Contact</dt>
          <dd>
            <a href="mailto:legal@dealwithyourex.com" className="font-semibold text-pink-dark underline underline-offset-2">legal@dealwithyourex.com</a>
          </dd>
        </dl>
        {intro && <div className="mt-4 border-t-2 border-ink/10 pt-4 text-muted">{intro}</div>}
        <details className="mt-4 border-t-2 border-ink/10 pt-4">
          <summary className="cursor-pointer font-bold">Contents</summary>
          <ol className="mt-3 grid gap-1 sm:grid-cols-2">
            {sections.map((s) => (
              <li key={s.s}>
                <a href={`#${slug(s.s)}`} className="text-muted underline-offset-2 hover:text-ink hover:underline">{s.s}</a>
              </li>
            ))}
          </ol>
        </details>
      </div>

      <article className="mt-10 space-y-4 leading-relaxed text-muted">
        {group(doc.blocks).map((b, i) => {
          if (b.t === "ul")
            return (
              <ul key={i} className="list-disc space-y-2 pl-6 marker:text-pink">
                {b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}
              </ul>
            );
          if (b.t === "h2")
            return (
              <h2 key={i} id={slug(b.s)} className="scroll-mt-32 pt-6 font-display text-2xl font-extrabold text-ink">
                {b.s}
              </h2>
            );
          if (b.t === "h3") return <h3 key={i} className="pt-2 font-display text-lg font-extrabold text-ink">{b.s}</h3>;
          return <p key={i}><Inline text={b.s} /></p>;
        })}
      </article>
      </div>
    </section>
  );
}
