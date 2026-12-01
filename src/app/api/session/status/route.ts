import { getUser } from "@/lib/request-context";
import { acquireSession, touchSession } from "@/lib/session-capacity";

export async function GET() {
  const user = await getUser();
  if (!user) return Response.json({ status: "anonymous" as const });
  if (await touchSession(user.id)) return Response.json({ status: "active" as const });
  const gate = await acquireSession(user.id);
  return Response.json({ status: gate === "waiting" ? ("waiting" as const) : ("active" as const) });
}