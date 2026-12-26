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

export const aiResumeProjectSchema = z.object({
  name: z.string().max(200).default(""),
  technologies: z.array(z.string().max(100)).max(30).default([]),
  startDate: z.string().max(60).default(""),
  endDate: z.string().max(60).default(""),
  bullets: z.array(z.string().max(1_000)).max(20).default([]),
});

export const resumeGenerationSchema = z.object({
  summary: z.string().max(4_000).default(""),
  projects: z.array(aiResumeProjectSchema).max(10).default([]),
  skills: z.array(z.string().max(100)).max(30).default([]),
});

export type ResumeGenerationPayload = z.infer<typeof resumeGenerationSchema>;
