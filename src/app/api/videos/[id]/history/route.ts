import { getRequestContext } from "@/lib/request-context";
import { saveWatchPosition } from "@/lib/watch-history-store";

export async function PUT(request: Request, ctx: RouteContext<"/api/videos/[id]/history">) {
  const requestContext = await getRequestContext();
  if (!requestContext) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const body = (await request.json()) as { positionSeconds?: unknown };
  const positionSeconds = Number(body.positionSeconds);
  if (!Number.isFinite(positionSeconds) || positionSeconds < 0) {
    return Response.json({ error: "Geçersiz konum." }, { status: 400 });
  }

  const { id: videoId } = await ctx.params;
  await saveWatchPosition(requestContext.userId, videoId, positionSeconds);
  return Response.json({ ok: true });
}
