import { getUser } from "@/lib/auth";
import { requireUserGemini } from "@/lib/credentials";
import { db, unwrap } from "@/lib/db";
import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/env";
import type { Syllabus } from "@/lib/syllabus";

export const maxDuration = 60;

export async function POST(request: Request, ctx: RouteContext<"/api/videos/[id]/chat">) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const { id: videoId } = await ctx.params;
  const body = (await request.json()) as { message?: string; syllabusId?: string };
  const message = (body.message ?? "").trim();
  if (!message) return Response.json({ error: "Mesaj boş." }, { status: 400 });

  let apiKey: string;
  try {
    apiKey = await requireUserGemini(user.id);
  } catch {
    return Response.json({ error: "Gemini bağlantısı gerekli." }, { status: 403 });
  }

  const video = unwrap(
    await db().from("videos").select("title, description").eq("id", videoId).maybeSingle(),
  ) as { title: string; description: string } | null;
  if (!video) return Response.json({ error: "Video yok." }, { status: 404 });

  let syllabus: Syllabus | null = null;
  if (body.syllabusId) {
    const row = unwrap(
      await db().from("syllabi").select("content").eq("id", body.syllabusId).eq("video_id", videoId).maybeSingle(),
    ) as { content: Syllabus } | null;
    syllabus = row?.content ?? null;
  }

  const context = syllabus
    ? `Video: ${video.title}\nSyllabus: ${JSON.stringify(syllabus)}`
    : `${video.title}\nAçıklama: ${video.description.slice(0, 1500)}`;

  const ai = new GoogleGenAI({ apiKey });
  const res = await ai.models.generateContent({
    model: env.screeningModel,
    contents: `Sen video içeriğine dayalı bir çalışma yardımcısısın. Türkçe, kısa ve net yanıt ver.\n\n${context}\n\nSoru: ${message}`,
    config: { maxOutputTokens: 1024, temperature: 0.3 },
  });

  return Response.json({ reply: res.text ?? "" });
}