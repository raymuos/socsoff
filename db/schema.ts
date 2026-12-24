import { pgTable, serial, text, integer, timestamp, unique } from "drizzle-orm/pg-core";

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
});

export const courseAliases = pgTable("course_aliases", {
  id: serial("id").primaryKey(),
  alias: text("alias").notNull().unique(), // normalized subject names
  courseId: integer("course_id").notNull().references(() => courses.id), //COURSE
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  courseId: integer("course_id").references(() => courses.id), //COURSE
}, (t) => [unique().on(t.code)]);

// export const subjectOfferings = pgTable("subject_offerings", {
//   id: serial("id").primaryKey(),
//   subjectId: integer("subject_id").notNull().references(() => subjects.id), //SUBJECTS
//   branch: text("branch").notNull(),
//   semester: integer("semester").notNull(),
// }, (t) => [unique().on(t.subjectId, t.branch)]);

export const papers = pgTable("papers", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull().references(() => subjects.id), //SUBJECTS
  year: integer("year").notNull(),
  examType: text("exam_type").notNull().default("end-sem"),
  fileUrl: text("file_url"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [unique().on(t.subjectId, t.year, t.examType)]);

export const paperOfferings = pgTable("paper_offerings", {
  id: serial("id").primaryKey(),
  paperId: integer("paper_id").notNull().references(() => papers.id, { onDelete: "cascade" }), //PAPERS
  branch: text("branch").notNull(),
  semester: integer("semester").notNull(),
}, (t) => [unique().on(t.paperId, t.branch)]);

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  paperId: integer("paper_id").notNull().references(() => papers.id, { onDelete: "cascade" }), //PAPERS
  number: text("number").notNull(),   // text type question numbers brah (1a, 2b, etc)
  text: text("text").notNull(),
  marks: integer("marks"),
});