"use client";

import Link from "next/link";
import { useActionState } from "react";
import { startCheckout, type CheckoutState } from "../../actions";

export function CheckoutForm({
  slug,
  priceLabel,
  paymentsEnabled,
}: {
  slug: string;
  priceLabel: string;
  paymentsEnabled: boolean;
}) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckout, {});

  // Until STRIPE_SECRET_KEY is set, point people to the contact form instead of a checkout that can't start.
  if (!paymentsEnabled) {
    return (
      <div className="space-y-4">
        <p className="rounded-xl bg-sand px-4 py-3 text-sm leading-relaxed text-muted">
          Online booking opens soon. In the meantime, tell us what you need and a coordinator will get back to you
          within one business day.
        </p>
        <Link href="/contact" className="btn-primary block w-full py-3 text-center text-base">
          Contact us to book
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="slug" value={slug} />
      <div>
        <label className="label" htmlFor="notes">
          Anything we should know? <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          className="input min-h-32"
          id="notes"
          name="notes"
          maxLength={2000}
          placeholder="Location, timing, how things are with your ex, anything that's important to you…"
        />
        <p className="mt-1.5 text-xs text-muted">Only your coordinator sees this.</p>
      </div>
      {state.error && <p className="rounded-xl bg-pink/10 px-4 py-3 text-sm font-medium text-pink-dark" role="alert">{state.error}</p>}
      <button type="submit" className="btn-primary w-full py-3 text-base" disabled={pending}>
        {pending ? "Opening secure checkout…" : `Continue to payment · ${priceLabel}`}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
        </svg>
        Secure payment powered by Stripe
      </p>
    </form>
  );
}
