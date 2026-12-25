import { z } from "zod";

export const analysisSchema = z.object({
  summary: z.string().min(1),
  objectives: z.array(z.string()),
  technologies: z.array(z.string()),
  features: z.array(z.string()),
  contributions: z.array(z.string()),
  milestones: z.array(z.string()),
  achievements: z.array(z.string()),
  resumeBullets: z.array(z.string()),
  skills: z.array(z.string()),
});

export type AnalysisPayload = z.infer<typeof analysisSchema>;

export const reportSchema = z.object({
  summary: z.string().min(1),
  importantCommits: z.array(z.string()),
  completedFeatures: z.array(z.string()),
  fixedIssues: z.array(z.string()),
  newTech: z.array(z.string()),
  achievements: z.array(z.string()),
  motivation: z.string().min(1),
});

export type ReportPayload = z.infer<typeof reportSchema>;
