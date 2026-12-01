import { getRequestContext } from "@/lib/request-context";
import { isSaved, toggleSaved } from "@/lib/library-store";

export async function GET(_request: Request, ctx: RouteContext<"/api/videos/[id]/library">) {
  const requestContext = await getRequestContext();
  if (!requestContext) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const { id: videoId } = await ctx.params;
  return Response.json({ saved: await isSaved(requestContext.userId, videoId) });
}

export async function POST(_request: Request, ctx: RouteContext<"/api/videos/[id]/library">) {
  const requestContext = await getRequestContext();
  if (!requestContext) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const { id: videoId } = await ctx.params;
  return Response.json({ saved: await toggleSaved(requestContext.userId, videoId) });
}
