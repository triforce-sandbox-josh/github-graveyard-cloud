"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { flowerLabel } from "@/lib/flowers-format";
import "./flowers.css";

type Ctx = {
  count: number;
  used: boolean;
  petals: number;
  leave: () => void;
};

const FlowerCtx = createContext<Ctx | null>(null);

const PETALS = 16;

export function FlowersProvider({
  login,
  repo,
  initial,
  children,
}: {
  login: string;
  repo: string;
  initial: number;
  children: React.ReactNode;
}) {
  const storeKey = `flower:${login.toLowerCase()}/${repo.toLowerCase()}`;
  const [count, setCount] = useState(initial);
  const [used, setUsed] = useState(false);
  const [petals, setPetals] = useState(0);

  useEffect(() => {
    try {
      setUsed(localStorage.getItem(storeKey) === "1");
    } catch {}
    const q = new URLSearchParams({ login, repo });
    fetch(`/api/flowers?${q}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.count === "number") setCount((c) => Math.max(c, d.count));
      })
      .catch(() => {});
  }, [login, repo, storeKey]);

  const leave = useCallback(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPetals((n) => n + 1);
      setTimeout(() => setPetals((n) => Math.max(0, n - 1)), 3200);
    }
    if (used) return;
    setUsed(true);
    try {
      localStorage.setItem(storeKey, "1");
    } catch {}
    setCount((c) => c + 1);
    track("flower_left", { item_id: `${login}/${repo}` });
    fetch("/api/flowers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login, repo }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.count === "number" && d.count > 0) setCount((c) => Math.max(c, d.count));
      })
      .catch(() => {});
  }, [used, storeKey, login, repo]);

  return <FlowerCtx.Provider value={{ count, used, petals, leave }}>{children}</FlowerCtx.Provider>;
}

export function FlowerCount({ large = false }: { large?: boolean }) {
  const ctx = useContext(FlowerCtx);
  if (!ctx) return null;
  return (
    <p
      className={`flower-count mt-2 font-sans font-semibold ${large ? "text-sm" : "text-[11px]"}`}
      aria-live="polite"
    >
      {flowerLabel(ctx.count)}
    </p>
  );
}

export function FlowerButton() {
  const ctx = useContext(FlowerCtx);
  if (!ctx) return null;
  const { used, petals, leave } = ctx;
  return (
    <div className="relative mt-8 flex justify-center">
      <button
        type="button"
        onClick={leave}
        aria-disabled={used}
        data-used={used ? "true" : "false"}
        className="flower-btn rounded-full px-5 py-2.5 text-sm font-semibold"
      >
        {used ? "Flower left 🌸" : "Leave a flower 🌸"}
      </button>
      {Array.from({ length: petals }).map((_, round) => (
        <div key={round} className="flower-fall" aria-hidden>
          {Array.from({ length: PETALS }).map((_, i) => (
            <span
              key={i}
              className="petal"
              style={
                {
                  "--x": `${((i * 37) % 100) - 50}vw`,
                  "--d": `${(i % 5) * 0.15}s`,
                  "--t": `${2 + (i % 4) * 0.35}s`,
                  "--r": `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg`,
                  left: `${(i * 7) % 100}%`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}
