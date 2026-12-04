"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { authClient } from "@/lib/auth-client";
import { safeNext } from "@/lib/safe-next";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  // Keep the button disabled until React has hydrated, so the form can never fall back to a native submit.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const destination = safeNext(next);
  const isSignup = mode === "signup";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setPending(true);
    const { error } = isSignup
      ? await authClient.signUp.email({ name: String(form.get("name") ?? "").trim(), email, password })
      : await authClient.signIn.email({ email, password });
    setPending(false);

    if (error) {
      setError(error.message ?? "Something went wrong. Please try again.");
      return;
    }
    router.push(destination);
    router.refresh();
  }

  const otherHref = `${isSignup ? "/login" : "/signup"}${next ? `?next=${encodeURIComponent(destination)}` : ""}`;

  return (
    <div className="card p-7 sm:p-9">
      <h1 className="font-display text-3xl font-semibold">{isSignup ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm text-muted">
        {isSignup
          ? "Free, private and takes less than a minute."
          : "Log in to book services and check on your orders."}
      </p>

      <form method="post" onSubmit={onSubmit} className="mt-7 space-y-4">
        {isSignup && (
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input className="input" id="name" name="name" required autoComplete="name" />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            className="input"
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={isSignup ? "new-password" : "current-password"}
          />
          {isSignup && <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>}
        </div>
        {error && <p className="text-sm font-medium text-ember-dark" role="alert">{error}</p>}
        <button type="submit" className="btn-primary w-full py-3" disabled={pending || !ready}>
          {pending ? "Please wait…" : isSignup ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isSignup ? "Already have an account? " : "New here? "}
        <Link href={otherHref} className="font-semibold text-ember hover:text-ember-dark">
          {isSignup ? "Log in" : "Create an account"}
        </Link>
      </p>
      {isSignup && (
        <p className="mt-4 text-center text-xs text-muted">
          By creating an account you agree to our <Link href="/terms" className="underline">Terms</Link> and{" "}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      )}
    </div>
  );
}

export function AuthFormSkeleton() {
  return (
    <div className="card animate-pulse p-7 sm:p-9" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-48 rounded bg-line" />
      <div className="mt-3 h-4 w-64 rounded bg-line/70" />
      <div className="mt-8 space-y-5">
        <div className="h-11 rounded-xl bg-line/60" />
        <div className="h-11 rounded-xl bg-line/60" />
        <div className="h-12 rounded-full bg-line" />
      </div>
    </div>
  );
}
