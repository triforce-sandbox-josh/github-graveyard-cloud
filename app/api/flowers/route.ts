import { addFlower, getFlowerCount } from "@/lib/flowers";
import { getGraveyard, USERNAME_RE } from "@/lib/github";

export const dynamic = "force-dynamic";

async function validGrave(login: unknown, repo: unknown) {
  if (typeof login !== "string" || typeof repo !== "string" || !USERNAME_RE.test(login) || !repo) return null;
  const res = await getGraveyard(login);
  if (!res.ok) return null;
  const grave = res.data.graves.find((g) => g.name.toLowerCase() === repo.toLowerCase());
  return grave ? { login: res.data.login, repo: grave.name } : null;
}

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  const g = await validGrave(p.get("login"), p.get("repo"));
  if (!g) return new Response(null, { status: 404 });
  try {
    return Response.json({ count: await getFlowerCount(g.login, g.repo) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[flowers] failed to read", e);
    return Response.json({ count: 0 }, { headers: { "Cache-Control": "no-store" } });
  }
}

export async function POST(req: Request) {
  let body: { login?: unknown; repo?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }
  const g = await validGrave(body.login, body.repo);
  if (!g) return new Response(null, { status: 404 });
  try {
    return Response.json({ count: await addFlower(g.login, g.repo) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[flowers] failed to record", e);
    return new Response(null, { status: 500 });
  }
}
