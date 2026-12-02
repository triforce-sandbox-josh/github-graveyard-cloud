import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

// Server-only flower counter in Firestore: one doc per grave,
// `flowers/{user}__{repo}` → { user, repo, count }. Nothing about the visitor
// is stored. Without FIREBASE_SERVICE_ACCOUNT, reads give 0 and adds are no-ops.

let cache: { raw: string | undefined; app: App | null } | undefined;

function adminApp() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (cache && cache.raw === raw) return cache.app;
  let app: App | null = null;
  if (raw) {
    try {
      const sa = JSON.parse(raw);
      if (typeof sa.private_key === "string") sa.private_key = sa.private_key.replace(/\\n/g, "\n");
      app = getApps()[0] ?? initializeApp({ credential: cert(sa) });
    } catch (e) {
      console.error("[flowers] FIREBASE_SERVICE_ACCOUNT must be the service account JSON on a single line", e);
    }
  }
  cache = { raw, app };
  return app;
}

// Per grave = per user and repo combination (case-insensitive).
export function graveKey(user: string, repo: string) {
  return `${user.toLowerCase()}__${repo.toLowerCase()}`;
}

export function flowerLabel(count: number) {
  return `${count} ${count === 1 ? "flower" : "flowers"} left`;
}

export async function getFlowers(user: string, repo: string): Promise<number> {
  const a = adminApp();
  if (!a) return 0;
  try {
    const snap = await getFirestore(a).collection("flowers").doc(graveKey(user, repo)).get();
    const c = snap.exists ? snap.data()?.count : 0;
    return typeof c === "number" && c > 0 ? c : 0;
  } catch (e) {
    console.error("[flowers] read failed", e);
    return 0;
  }
}

export async function addFlower(user: string, repo: string): Promise<number> {
  const a = adminApp();
  if (!a) return 0;
  const ref = getFirestore(a).collection("flowers").doc(graveKey(user, repo));
  await ref.set({ user, repo, count: FieldValue.increment(1) }, { merge: true });
  return getFlowers(user, repo);
}
