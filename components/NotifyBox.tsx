"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

// Same loose shape check as the server; the server is the authority.
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function NotifyBox({ login }: { login: string }) {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!agreed || pending) return;
    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value)) {
      setError("Please enter a valid email address so we know where to send the news.");
      return;
    }
    setError("");
    setPending(true);
    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, email: value, consent: true }),
      });
      if (res.status === 400) {
        setError("Please enter a valid email address so we know where to send the news.");
      } else if (!res.ok) {
        setError("The spirits dropped it. Please try again in a moment.");
      } else {
        track("notify_signup");
        setDone(true);
      }
    } catch {
      setError("The spirits dropped it. Please try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <section className="mx-auto mt-24 w-full max-w-md rounded-2xl border border-bone/20 bg-black/30 p-6 text-center text-bone">
        <p className="horror text-3xl">You&apos;re on the list!</p>
        <p className="mt-2 text-sm text-haze">We&apos;ll whisper when a repo dies.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto mt-24 w-full max-w-md rounded-2xl border border-bone/20 bg-black/30 p-6 text-left text-bone">
      <h3 className="text-xl font-bold">Get notified when a repo dies 🪦</h3>
      <form onSubmit={submit} className="mt-4" noValidate>
        <label htmlFor="notify-email" className="sr-only">
          Email address
        </label>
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
          className="w-full rounded-full bg-white/10 px-4 py-2.5 text-base text-bone outline-none ring-1 ring-bone/25 placeholder:text-bone/40 focus:ring-2 focus:ring-mint"
        />
        <label className="mt-3 flex items-start gap-2 text-sm text-haze">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 size-4 accent-[#b7ef9e]"
          />
          <span>Email me when my repos die</span>
        </label>
        <button
          type="submit"
          disabled={!agreed || pending}
          className="btn-ink mt-4 rounded-full px-6 py-2.5 text-sm font-bold disabled:opacity-60"
        >
          {pending ? "Saving…" : "Notify me"}
        </button>
        <p role="alert" className="mt-2 text-sm font-medium text-pumpkin empty:hidden">
          {error}
        </p>
      </form>
    </section>
  );
}
