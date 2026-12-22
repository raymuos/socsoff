import { db } from "@/db";
import { courseAliases } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export function normalize(s: string) {
  return s.toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function resolveCourse(rawName: string) {
  const n = normalize(rawName);

  const exact = await db.select().from(courseAliases)
    .where(eq(courseAliases.alias, n)).limit(1);
  if (exact[0]) return { courseId: exact[0].courseId, confident: true as const };

  const similar = await db.execute(sql`
    SELECT course_id, alias, similarity(alias, ${n}) AS score
    FROM course_aliases
    WHERE alias % ${n}
    ORDER BY score DESC LIMIT 3`);
  return { suggestions: similar.rows, confident: false as const };
}