import { z } from "zod";

export const IngestSchema = z.object({
  subject: z.object({
    code: z.string().trim().min(1).transform((s) => s.toUpperCase().replace(/\s+/g, "")),
    name: z.string().trim().min(1),
  }),
  offerings: z.array(z.object({
    branch: z.string().trim().min(1).transform((s) => s.toUpperCase()),
    semester: z.number().int().min(1).max(8),
  })).min(1),
  paper: z.object({
    year: z.number().int().min(1970).max(2100),
    examType: z.string().trim().default("end-sem"),
    fileUrl: z.url().nullish(),
  }),
  questions: z.array(z.object({
    number: z.string().trim().min(1),
    text: z.string().trim().min(1),
    marks: z.number().int().nullish(),
  })).default([]),
});

export type IngestInput = z.infer<typeof IngestSchema>;