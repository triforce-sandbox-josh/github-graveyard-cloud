import { getGraveyard, USERNAME_RE } from "@/lib/github";
import { isValidEmail, normalizeEmail, saveSignup } from "@/lib/notify";

// "Get notified when a repo dies" sign-up. Only real GitHub users are accepted.
export async function POST(req: Request) {
  let body: { login?: unknown; email?: unknown; consent?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const { login, email: rawEmail, consent } = body;
  if (typeof login !== "string" || !USERNAME_RE.test(login)) return new Response(null, { status: 400 });
  if (consent !== true) return new Response(null, { status: 400 });
  if (typeof rawEmail !== "string") return new Response(null, { status: 400 });
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return new Response(null, { status: 400 });

  const res = await getGraveyard(login);
  if (!res.ok) return new Response(null, { status: res.reason === "not-found" ? 404 : 503 });

  try {
    if (!(await saveSignup(res.data.login, email))) return new Response(null, { status: 503 });
  } catch (e) {
    console.error("[notify] failed to save", e);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
