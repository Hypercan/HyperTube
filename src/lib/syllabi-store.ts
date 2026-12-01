import "server-only";
import { db, unwrap } from "./db";
import type { Syllabus } from "./syllabus";

export type SyllabusRow = {
  id: string;
  video_id: string;
  author_user_id: string | null;
  content: Syllabus;
  model: string;
  created_at: string;
  score: number;
};

export async function listSyllabiForVideo(videoId: string): Promise<SyllabusRow[]> {
  const rows = unwrap(
    await db().from("syllabi").select("id, video_id, author_user_id, content, model, created_at").eq("video_id", videoId),
  ) as Omit<SyllabusRow, "score">[];
  if (!rows.length) return [];
  const votes = unwrap(
    await db().from("syllabus_votes").select("syllabus_id, value").in("syllabus_id", rows.map((r) => r.id)),
  ) as { syllabus_id: string; value: number }[];
  const scores = new Map<string, number>();
  for (const v of votes) scores.set(v.syllabus_id, (scores.get(v.syllabus_id) ?? 0) + v.value);
  return rows
    .map((r) => ({ ...r, score: scores.get(r.id) ?? 0 }))
    .sort((a, b) => b.score - a.score || Date.parse(b.created_at) - Date.parse(a.created_at));
}

export async function voteSyllabus(userId: string, syllabusId: string, value: -1 | 1 | 0): Promise<void> {
  if (value === 0) {
    unwrap(await db().from("syllabus_votes").delete().eq("syllabus_id", syllabusId).eq("user_id", userId));
    return;
  }
  unwrap(
    await db().from("syllabus_votes").upsert({ syllabus_id: syllabusId, user_id: userId, value }, { onConflict: "syllabus_id,user_id" }),
  );
}

export async function deleteSyllabusIfAuthor(userId: string, syllabusId: string): Promise<boolean> {
  const row = unwrap(
    await db().from("syllabi").select("author_user_id").eq("id", syllabusId).maybeSingle(),
  ) as { author_user_id: string | null } | null;
  if (!row || row.author_user_id !== userId) return false;
  unwrap(await db().from("syllabus_votes").delete().eq("syllabus_id", syllabusId));
  unwrap(await db().from("syllabi").delete().eq("id", syllabusId));
  return true;
}