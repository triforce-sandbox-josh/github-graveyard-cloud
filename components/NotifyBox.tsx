"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

export function NotifyBox({ login }: { login: string }) {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!agreed || pending) return;
    setError("");
    setPending(true);
    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, email, consent: agreed }),
      });
      if (res.ok) {
        track("notify_signup");
        setDone(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(
          data?.error === "invalid-email"
            ? "Please enter a valid email address."
            : "Something went wrong. Please try again.",
        );
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <section className="mx-auto mt-20 w-full max-w-md rounded-2xl border border-bone/20 bg-black/30 p-6 text-center text-bone">
        <p className="text-xl font-bold">You&apos;re on the list! 🪦</p>
      </section>
    );
  }

  return (
    <section className="mx-auto mt-20 w-full max-w-md rounded-2xl border border-bone/20 bg-black/30 p-6 text-bone">
      <h3 className="text-xl font-bold">Get notified when a repo dies 🪦</h3>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-3" noValidate>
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
          className="w-full rounded-full bg-white/10 px-4 py-2.5 text-base text-bone outline-none ring-1 ring-bone/20 placeholder:text-bone/40 focus:ring-2 focus:ring-mint"
        />
        <label className="flex items-start gap-2 text-sm text-haze">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1" />
          <span>Email me when my repos die</span>
        </label>
        <button
          type="submit"
          aria-disabled={!agreed}
          disabled={pending}
          className={`rounded-full bg-mint px-5 py-2.5 text-sm font-bold text-black ${agreed ? "" : "opacity-50"}`}
        >
          Notify me
        </button>
        <p role="alert" className="text-sm font-medium text-pumpkin empty:hidden">
          {error}
        </p>
      </form>
    </section>
  );
}
