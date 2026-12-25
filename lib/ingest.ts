import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { subjects, papers, paperBranches, questions } from "@/db/schema";
import { resolveCourse } from "@/lib/resolve";
import type { IngestInput } from "@/lib/ingest-schema";

export async function ingestPaper(input: IngestInput) {
  const { subject: s, branches, paper: p, questions: qs } = input;

  let [dbSubject] = await db
    .select()
    .from(subjects)
    .where(eq(subjects.code, s.code));
  const resolved = await resolveCourse(s.name);
  const courseId = resolved.confident ? resolved.courseId : null;

  if (!dbSubject) {
    [dbSubject] = await db
      .insert(subjects)
      .values({ code: s.code, name: s.name, semester: s.semester, courseId })
      .returning();
  } else if (dbSubject.courseId === null && courseId !== null) {
    await db
      .update(subjects)
      .set({ courseId: courseId })
      .where(eq(subjects.id, dbSubject.id));
  }

  let [dbPaper] = await db
    .select()
    .from(papers)
    .where(
      and(
        eq(papers.subjectId, dbSubject.id),
        eq(papers.year, p.year),
        eq(papers.examType, p.examType),
      ),
    );

  if (dbPaper?.status === "approved") {
    return { status: "duplicate" as const, paperId: dbPaper.id };
  }

  if (!dbPaper) {
    [dbPaper] = await db
      .insert(papers)
      .values({
        subjectId: dbSubject.id,
        year: p.year,
        examType: p.examType,
        fileUrl: p.fileUrl ?? null,
      })
      .returning();
  } else {
    await db.delete(questions).where(eq(questions.paperId, dbPaper.id));
  }

  await db.insert(paperBranches).values(
    branches.map((b) => ({
      paperId: dbPaper.id,
      branch: b.branch,
    })),
  ).onConflictDoNothing;

  if(qs.length > 0) {
    await db.insert(questions).values(
        qs.map((q) => ({
            paperId: dbPaper.id,
            number: q.number,
            text: q.text,
            marks: q.marks,
        })),
    );
  }

  return {
    status: "created" as const,
    paperId: dbPaper.id,
    subjectId: dbSubject.id,
    courseMapped: dbSubject.courseId !== null || courseId !== null,
    ...(resolved.confident ? {} : { suggestions: resolved.suggestions }),
  };

}
