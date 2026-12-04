"use client";

import { useActionState } from "react";
import { sendContactMessage, type ContactState } from "./actions";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, {});

  if (state.ok) {
    return (
      <div className="card p-8 text-center">
        <h2 className="font-display text-2xl font-semibold">Thanks, we&apos;ve got it.</h2>
        <p className="mt-2 text-muted">A coordinator will reply within one business day.</p>
      </div>
    );
  }

  return (
    <form action={action} className="card space-y-5 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input className="input" id="name" name="name" required autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone <span className="font-normal text-muted">(optional)</span></label>
          <input className="input" id="phone" name="phone" type="tel" autoComplete="tel" />
        </div>
        <div>
          <label className="label" htmlFor="topic">What do you need help with?</label>
          <select className="input" id="topic" name="topic" defaultValue="">
            <option value="" disabled>Choose one</option>
            <option>Moving out / moving them out</option>
            <option>Getting belongings back</option>
            <option>Legal questions</option>
            <option>Shared accounts &amp; bills</option>
            <option>Communicating with my ex</option>
            <option>Something else</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="message">Tell us what&apos;s going on</label>
        <textarea className="input min-h-36" id="message" name="message" required />
      </div>
      {state.error && <p className="text-sm font-medium text-ember-dark" role="alert">{state.error}</p>}
      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
