import { db } from "@/db";
import { courseAliases } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export function normalizeSubjectName(s: string) {
  return s
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replaceAll(/\s+/g, " ")
    .trim()
    .replace(/s$/, "");
}

export function normalizeBranchName(s: string) {
  return s
    .toUpperCase()
    .trim()
    .replaceAll(/\s+/g, "");
}

export async function resolveCourse(rawName: string) {
  const norName = normalizeSubjectName(rawName);

  const exact = await db.select().from(courseAliases)
    .where(eq(courseAliases.alias, norName)).limit(1);
  if (exact[0]) return { courseId: exact[0].courseId, confident: true as const };

  const similar = await db.execute(sql`
    SELECT course_id, alias, similarity(alias, ${norName}) AS score
    FROM course_aliases
    WHERE alias % ${norName}
    ORDER BY score DESC LIMIT 3`);
  return { suggestions: similar.rows, confident: false as const };
}