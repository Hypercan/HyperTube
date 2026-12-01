import { after } from "next/server";
import { getRequestContext } from "@/lib/request-context";
import { refreshStatus, startManualRefresh } from "@/lib/refresh-job";

/** Covers the background job scheduled with `after` (Next/Vercel keep the invocation alive). */
export const maxDuration = 300;

export async function GET() {
  const ctx = await getRequestContext();
  if (!ctx) return Response.json({ error: "Giriş gerekli" }, { status: 401 });
  return Response.json(await refreshStatus(ctx.userId));
}

export async function POST() {
  const ctx = await getRequestContext();
  if (!ctx) return Response.json({ error: "Giriş gerekli" }, { status: 401 });

  const result = await startManualRefresh(ctx, (job) => {
    after(job);
  });
  if ("error" in result) {
    const status = result.error.includes("Gemini") ? 403 : 429;
    return Response.json(result, { status });
  }
  return Response.json(result, { status: 202 });
}
