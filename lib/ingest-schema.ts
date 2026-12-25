import { z } from "zod";
import { normalizeBranchName } from "./resolve";

export const IngestSchema = z.object({
  subject: z.object({
    code: z.string().trim().min(1).transform((s) => s.toUpperCase().replace(/\s+/g, "")),
    name: z.string().trim().min(1),
    semester: z.number().int().min(1).max(8),
  }),
  paper: z.object({
    year: z.number().int().min(1970).max(2100),
    examType: z.string().trim().default("end-term"),
    fileUrl: z.url().nullish(),
  }),
  branches: z.array(z.object({
    branch: z.string().trim().min(1).transform((s) => normalizeBranchName(s)),
  })).min(1),
  questions: z.array(z.object({
    number: z.string().trim().min(1),
    text: z.string().trim().min(1),
    marks: z.string().trim().min(1),
  })).default([]),
});

export type IngestInput = z.infer<typeof IngestSchema>;