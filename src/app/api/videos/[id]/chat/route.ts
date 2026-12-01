import { db, unwrap } from "@/lib/db";
import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/env";
import { noteToPlainText } from "@/lib/note";
import { loadNote } from "@/lib/note-store";
import { getRequestContext } from "@/lib/request-context";

export const maxDuration = 60;

export async function POST(request: Request, ctx: RouteContext<"/api/videos/[id]/chat">) {
  const requestContext = await getRequestContext();
  if (!requestContext) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const { id: videoId } = await ctx.params;
  const body = (await request.json()) as { message?: string };
  const message = (body.message ?? "").trim();
  if (!message) return Response.json({ error: "Mesaj boş." }, { status: 400 });

  const apiKey = requestContext.gemini;
  if (!apiKey) return Response.json({ error: "Gemini bağlantısı gerekli." }, { status: 403 });

  const video = unwrap(
    await db().from("videos").select("title, description").eq("id", videoId).maybeSingle(),
  ) as { title: string; description: string } | null;
  if (!video) return Response.json({ error: "Video yok." }, { status: 404 });

  const note = await loadNote(requestContext.userId, videoId);
  const noteText = note ? noteToPlainText(note).slice(0, 6000) : "";

  const context = `${video.title}\nAçıklama: ${video.description.slice(0, 1500)}${noteText ? `\n\nKullanıcının notu:\n${noteText}` : ""}`;

  const ai = new GoogleGenAI({ apiKey });
  const res = await ai.models.generateContent({
    model: env.screeningModel,
    contents: `Sen video içeriğine dayalı bir çalışma yardımcısısın. Türkçe, kısa ve net yanıt ver.\n\n${context}\n\nSoru: ${message}`,
    config: { maxOutputTokens: 1024, temperature: 0.3 },
  });

  return Response.json({ reply: res.text ?? "" });
}
