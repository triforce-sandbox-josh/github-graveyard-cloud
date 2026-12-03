import { DiggingSkeleton } from "./DiggingSkeleton";

// Full-page spinner: the digging skeleton and its shovel on the dusk night
// background. Stays up until the page is reloaded.
export function FullPageSpinner({ caption = "Digging up the dead…" }: { caption?: string }) {
  return (
    <div className="dusk grain fixed inset-0 z-[100] flex flex-col items-center justify-center px-4 text-center" role="status" aria-live="polite">
      <DiggingSkeleton className="w-52 sm:w-64" />
      <p className="horror mt-6 text-[clamp(2rem,7vw,3.6rem)] uppercase">{caption}</p>
    </div>
  );
}
