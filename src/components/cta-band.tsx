import Link from "next/link";

export function CtaBand() {
  return (
    <section className="container-x mt-24">
      <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-pink px-6 py-14 shadow-[8px_8px_0_0_var(--color-ink)] sm:px-14 sm:py-16">
        <div className="pointer-events-none absolute -right-10 -top-10 hidden h-56 w-56 rounded-full border-2 border-ink bg-sun sm:block" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-16 right-32 hidden h-40 w-40 rounded-full border-2 border-ink bg-teal sm:block" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <h2 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Ready to make it our problem?
          </h2>
          <p className="mt-5 max-w-lg text-lg font-medium">
            Free account. About two minutes. No awkward phone calls with your ex.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn-dark px-7 py-3.5 text-base">
              Get started
            </Link>
            <Link href="/contact" className="btn-outline px-7 py-3.5 text-base">
              Talk to a person first
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
