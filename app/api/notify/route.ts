import { getGraveyard, USERNAME_RE } from "@/lib/github";
import { checkSignup, saveSignup } from "@/lib/notify";

export async function POST(req: Request) {
  let body: { login?: unknown; email?: unknown; consent?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const { login } = body;
  if (typeof login !== "string" || !USERNAME_RE.test(login)) return Response.json({ error: "bad-request" }, { status: 400 });

  const check = checkSignup(body.email, body.consent);
  if (!check.ok) return Response.json({ error: check.reason }, { status: 400 });

  const res = await getGraveyard(login);
  if (!res.ok) return Response.json({ error: res.reason }, { status: res.reason === "not-found" ? 404 : 503 });

  try {
    if (!(await saveSignup(res.data.login, check.email))) return Response.json({ error: "unavailable" }, { status: 503 });
  } catch (e) {
    console.error("[notify] failed to save", e);
    return Response.json({ error: "save-failed" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
