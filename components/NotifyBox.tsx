"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { isValidEmail, normalizeEmail } from "@/lib/email";

export function NotifyBox({ login }: { login: string }) {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!agreed || pending) return;
    if (!isValidEmail(normalizeEmail(email))) {
      setError("Please enter a valid email so the spirits can reach you.");
      return;
    }
    setError("");
    setPending(true);
    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, email: normalizeEmail(email), agreed: true }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("notify_signup");
      setDone(true);
    } catch {
      setError("The spirits dropped it. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <section className="mx-auto mt-24 w-full max-w-md rounded-2xl border border-bone/20 bg-white/5 p-6 text-center text-bone">
        <p role="status" className="text-xl font-bold">You&apos;re on the list!</p>
      </section>
    );
  }

  return (
    <section className="mx-auto mt-24 w-full max-w-md rounded-2xl border border-bone/20 bg-white/5 p-5 text-left text-bone">
      <form onSubmit={submit} noValidate>
        <h3 className="text-xl font-bold">Get notified when a repo dies 🪦</h3>
        <label htmlFor="notify-email" className="sr-only">Email</label>
        <input
          id="notify-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={!!error}
          aria-describedby={error ? "notify-err" : undefined}
          className="mt-3 w-full rounded-full bg-white/10 px-4 py-2.5 text-base text-bone outline-none ring-1 ring-bone/20 placeholder:text-bone/40 focus:ring-2 focus:ring-mint"
        />
        <label className="mt-3 flex items-center gap-2 text-sm text-haze">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="size-4" />
          Email me when my repos die
        </label>
        <button
          type="submit"
          disabled={!agreed || pending}
          className="mt-4 rounded-full bg-mint px-6 py-2.5 text-sm font-bold text-black disabled:opacity-50"
        >
          Notify me
        </button>
        <p id="notify-err" role="alert" className="mt-2 text-sm font-medium text-pumpkin empty:hidden">
          {error}
        </p>
      </form>
    </section>
  );
}
