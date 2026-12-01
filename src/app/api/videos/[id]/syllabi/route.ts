import { after } from "next/server";
import { getUser } from "@/lib/auth";
import { hasGeminiConnection, requireUserGemini } from "@/lib/credentials";
import { db, today, unwrap, type Video } from "@/lib/db";
import { friendlyGeminiError, geminiErrorDetail, generateSyllabus } from "@/lib/gemini";
import { listSyllabiForVideo } from "@/lib/syllabi-store";
import { MAX_ANALYZABLE_SECONDS, type SyllabusState } from "@/lib/syllabus";

export const maxDuration = 300;

const ANALYSIS_BUDGET_MS = 280_000;
const STALE_AFTER_MS = 310_000;

type Job = { status: "running" | "failed"; error: string | null; started_at: string };

async function userJob(videoId: string, userId: string): Promise<SyllabusState> {
  const job = unwrap(
    await db().from("syllabus_jobs").select("status, error, started_at").eq("video_id", videoId).eq("author_user_id", userId).maybeSingle(),
  ) as Job | null;
  if (!job) return { status: "none" };
  if (job.status === "failed") return { status: "failed", error: job.error ?? "Bilinmeyen hata." };
  if (Date.now() - Date.parse(job.started_at) > STALE_AFTER_MS) {
    return { status: "failed", error: "Analiz zaman aşımına uğradı. Tekrar dene." };
  }
  return { status: "running", startedAt: job.started_at };
}

export async function GET(_request: Request, ctx: RouteContext<"/api/videos/[id]/syllabi">) {
  const { id } = await ctx.params;
  const user = await getUser();
  const syllabi = await listSyllabiForVideo(id);
  let job: SyllabusState = { status: "none" };
  let canGenerate = false;
  if (user) {
    canGenerate = await hasGeminiConnection(user.id);
    job = await userJob(id, user.id);
  }
  return Response.json({ syllabi, job, canGenerate });
}

export async function POST(_request: Request, ctx: RouteContext<"/api/videos/[id]/syllabi">) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const { id } = await ctx.params;
  const state = await userJob(id, user.id);
  if (state.status === "running") return Response.json(state, { status: 202 });

  const video = unwrap(await db().from("videos").select("*").eq("id", id).maybeSingle()) as Video | null;
  if (!video) return Response.json({ error: "Video bulunamadı." }, { status: 404 });
  if (video.duration_seconds > MAX_ANALYZABLE_SECONDS) {
    return Response.json({ status: "failed", error: "Video 2 saatten uzun." } satisfies SyllabusState, { status: 422 });
  }

  let geminiKey: string;
  try {
    geminiKey = await requireUserGemini(user.id);
  } catch {
    return Response.json({ error: "Gemini bağlantısı gerekli." }, { status: 403 });
  }

  const todayRows = unwrap(
    await db().from("syllabi").select("video_id").eq("author_user_id", user.id).gte("created_at", `${today()}T00:00:00+03:00`),
  ) as { video_id: string }[];
  let usedSeconds = 0;
  if (todayRows.length) {
    const vids = todayRows.map((r) => r.video_id);
    const durations = unwrap(await db().from("videos").select("duration_seconds").in("id", vids)) as { duration_seconds: number }[];
    usedSeconds = durations.reduce((s, d) => s + d.duration_seconds, 0);
  }
  const { env } = await import("@/lib/env");
  if (usedSeconds + video.duration_seconds > env.dailyDeepAnalysisSeconds) {
    return Response.json({ status: "failed", error: "Günlük derin analiz sınırına ulaşıldı." } satisfies SyllabusState, { status: 429 });
  }

  const startedAt = new Date().toISOString();
  const { error: insertError } = await db().from("syllabus_jobs").insert({
    video_id: id,
    author_user_id: user.id,
    status: "running",
    error: null,
    detail: null,
    started_at: startedAt,
    finished_at: null,
  });
  if (insertError) {
    if (insertError.code === "23505") return Response.json(await userJob(id, user.id), { status: 202 });
    throw new Error(insertError.message);
  }

  after(() => analyze(video, user.id, geminiKey));
  return Response.json({ status: "running", startedAt } satisfies SyllabusState, { status: 202 });
}

async function analyze(video: Video, authorUserId: string, apiKey: string) {
  const started = Date.now();
  try {
    const { syllabus, model } = await generateSyllabus(
      { id: video.id, title: video.title, durationSeconds: video.duration_seconds },
      { deadline: started + ANALYSIS_BUDGET_MS, apiKey },
    );
    unwrap(
      await db().from("syllabi").insert({
        video_id: video.id,
        author_user_id: authorUserId,
        content: syllabus,
        model,
      }),
    );
    unwrap(await db().from("syllabus_jobs").delete().eq("video_id", video.id).eq("author_user_id", authorUserId));
  } catch (error) {
    const seconds = Math.round((Date.now() - started) / 1000);
    console.error(`Syllabus failed for ${video.id}`, error);
    unwrap(
      await db()
        .from("syllabus_jobs")
        .update({
          status: "failed",
          error: `Syllabus üretilemedi: ${friendlyGeminiError(error)}`,
          detail: `${seconds}s: ${geminiErrorDetail(error)}`,
          finished_at: new Date().toISOString(),
        })
        .eq("video_id", video.id)
        .eq("author_user_id", authorUserId),
    );
  }
}