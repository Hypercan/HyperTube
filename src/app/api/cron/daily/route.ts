import { timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { db, unwrap } from "@/lib/db";
import { runDailyPipeline } from "@/lib/pipeline";
import { contextForUser } from "@/lib/request-context";

export const maxDuration = 300;

/** Vercel Cron: her Gemini bağlantılı kullanıcı için ayrı pipeline. */
export async function GET(request: Request) {
  const auth = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${env.cronSecret}`);
  if (auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
    return new Response(null, { status: 401 });
  }

  const connected = unwrap(
    await db().from("user_api_connections").select("user_id").not("gemini_ciphertext", "is", null),
  ) as { user_id: string }[];
  const owners = unwrap(await db().from("profiles").select("id").eq("is_owner", true)) as { id: string }[];
  const userIds = [...new Set([...connected.map((c) => c.user_id), ...owners.map((o) => o.id)])];

  const reports: { userId: string; feedSize: number }[] = [];
  const budget = Math.max(60_000, Math.floor(270_000 / Math.max(1, userIds.length)));
  for (const userId of userIds) {
    const report = await runDailyPipeline({ budgetMs: budget, ctx: await contextForUser(userId) });
    reports.push({ userId, feedSize: report.feedSize });
  }

  return Response.json({ ok: true, users: reports.length, reports });
}