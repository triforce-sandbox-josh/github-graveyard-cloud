import { createHash } from "node:crypto";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

// Server-only "notify me" sign-ups in Firestore: `notifySignups/{hash}` →
// { email, username, createdAt }. The doc id is a hash of username + email,
// so the same email can't be saved twice for one username.

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

// Placeholder check, kept in one place so a well-known validation library can
// replace it once it is added to the project's dependencies.
export function isValidEmail(email: string) {
  const e = normalizeEmail(email);
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

function adminApp(): App | null {
  const existing = getApps()[0];
  if (existing) return existing;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw);
    if (typeof sa.private_key === "string") sa.private_key = sa.private_key.replace(/\\n/g, "\n");
    return initializeApp({ credential: cert(sa) });
  } catch (e) {
    console.error("[notify] FIREBASE_SERVICE_ACCOUNT must be the service account JSON on a single line", e);
    return null;
  }
}

export type SignupResult = "saved" | "duplicate" | "invalid" | "no-consent" | "unavailable";

export async function saveSignup(email: string, username: string, agreed: boolean): Promise<SignupResult> {
  if (!agreed) return "no-consent";
  if (typeof email !== "string" || !isValidEmail(email)) return "invalid";
  const e = normalizeEmail(email);
  const u = username.trim().toLowerCase();
  const a = adminApp();
  if (!a) return "unavailable";
  const id = createHash("sha256").update(`${u}\n${e}`).digest("hex");
  try {
    await getFirestore(a)
      .collection("notifySignups")
      .doc(id)
      .create({ email: e, username: u, createdAt: FieldValue.serverTimestamp() });
    return "saved";
  } catch (err) {
    // gRPC ALREADY_EXISTS: this email is already on the list for this username.
    if ((err as { code?: number | string })?.code === 6 || (err as { code?: string })?.code === "already-exists") {
      return "duplicate";
    }
    console.error("[notify] save failed", err);
    return "unavailable";
  }
}
