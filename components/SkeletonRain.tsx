"use client";

import { useEffect, useRef, useState } from "react";

const COUNT = 40;
const DURATION_MS = 4000;

export function SkeletonRain() {
  const [run, setRun] = useState(0);
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function start() {
    if (timer.current) clearTimeout(timer.current);
    setRun((r) => r + 1);
    setActive(true);
    timer.current = setTimeout(() => setActive(false), DURATION_MS);
  }

  return (
    <>
      <style>{`@keyframes skeleton-fall{from{transform:translateY(-12vh) rotate(0deg)}to{transform:translateY(112vh) rotate(360deg)}}`}</style>
      {active && (
        <div key={run} aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
          {Array.from({ length: COUNT }, (_, i) => (
            <span
              key={i}
              className="absolute top-0 text-3xl"
              style={{
                left: `${(i / COUNT) * 100 + ((i * 7) % 5)}%`,
                animation: `skeleton-fall ${1.6 + ((i * 13) % 10) / 10}s linear ${((i * 17) % 20) / 10}s 1 both`,
              }}
            >
              💀
            </span>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={start}
        className="fixed bottom-4 right-4 z-[70] rounded-full bg-ink px-4 py-2 text-sm font-bold text-peach shadow-lg"
      >
        💀 Skeleton rain
      </button>
    </>
  );
}
