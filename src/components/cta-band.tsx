import Link from "next/link";

export function CtaBand() {
  return (
    <section className="container-x mt-24">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 text-cream sm:px-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-ember/30 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
            You focus on moving on. We&apos;ll handle the rest.
          </h2>
          <p className="mt-4 text-cream/75">
            Create a free account to book a service, or tell us what&apos;s going on and we&apos;ll
            suggest the right plan.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn-primary">
              Create free account
            </Link>
            <Link href="/contact" className="btn border border-cream/25 text-cream hover:bg-cream/10">
              Talk to us first
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
