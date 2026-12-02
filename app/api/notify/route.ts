import { isValidEmail, normalizeEmail } from "@/lib/email";
import { getGraveyard, USERNAME_RE } from "@/lib/github";
import { saveSignup } from "@/lib/notify";

export async function POST(req: Request) {
  let body: { login?: unknown; email?: unknown; agreed?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const { login, email, agreed } = body;
  if (typeof login !== "string" || !USERNAME_RE.test(login)) return new Response(null, { status: 400 });
  if (typeof email !== "string" || !isValidEmail(normalizeEmail(email))) return new Response(null, { status: 400 });
  if (agreed !== true) return new Response(null, { status: 400 });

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
