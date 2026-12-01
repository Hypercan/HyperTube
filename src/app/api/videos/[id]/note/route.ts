import { getRequestContext } from "@/lib/request-context";
import { loadNote, saveNote } from "@/lib/note-store";
import type { NoteNode } from "@/lib/note";

const MAX_NOTE_BYTES = 200_000;

export async function GET(_request: Request, ctx: RouteContext<"/api/videos/[id]/note">) {
  const requestContext = await getRequestContext();
  if (!requestContext) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const { id: videoId } = await ctx.params;
  return Response.json({ content: await loadNote(requestContext.userId, videoId) });
}

export async function PUT(request: Request, ctx: RouteContext<"/api/videos/[id]/note">) {
  const requestContext = await getRequestContext();
  if (!requestContext) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const raw = await request.text();
  if (raw.length > MAX_NOTE_BYTES) return Response.json({ error: "Not çok uzun." }, { status: 413 });
  let content: NoteNode | undefined;
  try {
    content = (JSON.parse(raw) as { content?: NoteNode }).content;
  } catch {
    return Response.json({ error: "Geçersiz not." }, { status: 400 });
  }
  if (content?.type !== "doc") return Response.json({ error: "Geçersiz not." }, { status: 400 });

  const { id: videoId } = await ctx.params;
  await saveNote(requestContext.userId, videoId, content);
  return Response.json({ ok: true });
}
