"use client";

import { useState } from "react";
import { FullPageSpinner } from "@/components/FullPageSpinner";

export default function SpinnerPage() {
  const [on, setOn] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center">
      <button
        type="button"
        onClick={() => setOn(true)}
        className="rounded-full border-2 border-ink px-6 py-3 text-lg font-semibold"
      >
        Start the spinner
      </button>
      {on && <FullPageSpinner />}
    </main>
  );
}
