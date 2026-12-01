import { getUser } from "@/lib/request-context";
import { voteSyllabus } from "@/lib/syllabi-store";

export async function POST(request: Request, ctx: RouteContext<"/api/syllabi/[id]/vote">) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Giriş gerekli" }, { status: 401 });
  const { id } = await ctx.params;
  const body = (await request.json()) as { value?: number };
  const value = body.value === 1 ? 1 : body.value === -1 ? -1 : 0;
  await voteSyllabus(user.id, id, value as -1 | 0 | 1);
  return Response.json({ ok: true });
}