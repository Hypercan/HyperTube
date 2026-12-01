import { getUser } from "@/lib/request-context";
import { deleteSyllabusIfAuthor } from "@/lib/syllabi-store";

export async function DELETE(_request: Request, ctx: RouteContext<"/api/syllabi/[id]">) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Giriş gerekli" }, { status: 401 });
  const { id } = await ctx.params;
  const ok = await deleteSyllabusIfAuthor(user.id, id);
  if (!ok) return Response.json({ error: "Silinemez." }, { status: 403 });
  return Response.json({ ok: true });
}