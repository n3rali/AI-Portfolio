import { demoProvider } from "./demo";
import type { AiProvider, RepoEvidence } from "./provider";
import type {
  AnalysisPayload,
  ReportPayload,
  ResumeGenerationPayload,
} from "./schemas";
import {
  analysisSchema,
  reportSchema,
  resumeGenerationSchema,
} from "./schemas";
import type { Locale } from "@/lib/i18n/locale";

const languageName: Record<Locale, string> = {
  kk: "Kazakh",
  en: "English",
  ru: "Russian",
};

function systemPrompt(locale: Locale) {
  return [
    `You analyze developer GitHub metadata and write in ${languageName[locale]}.`,
    "Write natural, grammatical sentences in the target language — never word-for-word translation.",
    "Only state facts supported by the supplied metadata. Never invent achievements, features, or technologies.",
    "If evidence is thin, keep lists short rather than guessing.",
    "Return only valid JSON matching the requested shape.",
  ].join(" ");
}

function resumeSystemPrompt(locale: Locale) {
  return [
    `You write concise, ATS-friendly resume content in ${languageName[locale]}.`,
    "Use only facts from the supplied data. Never invent employers, degrees, dates, metrics, or technologies.",
    "Do not copy raw commit messages; turn evidence into clear professional bullet points.",
    "Return only valid JSON matching the requested shape.",
  ].join(" ");
}

async function chatJson<T>(
  endpoint: string,
  apiKey: string,
  model: string,
  system: string,
  user: string,
  validate: (v: unknown) => T,
): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`AI provider error ${res.status}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI provider returned empty content");
  return validate(JSON.parse(content));
}

/**
 * OpenAI-compatible chat completions provider. Configure with:
 * AI_BASE_URL (default https://api.openai.com/v1), AI_API_KEY, AI_MODEL.
 */
export const openAiProvider: AiProvider = {
  name: "ai",

  async analyzeRepository(evidence: RepoEvidence, locale: Locale): Promise<AnalysisPayload> {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) throw new Error("AI_API_KEY is not configured");
    const endpoint = `${(process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "")}/chat/completions`;
    const model = process.env.AI_MODEL ?? "gpt-4o-mini";

    // Trim evidence so we never send whole repositories or source code.
    const compact = {
      name: evidence.name,
      description: evidence.description,
      language: evidence.language,
      languages: evidence.languages,
      commits: evidence.commits.slice(0, 50).map((c) => ({
        message: c.message.slice(0, 200),
        files: c.files.slice(0, 10),
        date: c.date,
      })),
      pullRequests: evidence.pullRequests.slice(0, 20).map((p) => p.title.slice(0, 200)),
      readme: evidence.readme?.slice(0, 4000),
    };

    const user = `Analyze this repository metadata and return JSON with keys:
summary (string), objectives (string[]), technologies (string[]), features (string[]),
contributions (string[]), milestones (string[]), achievements (string[]),
resumeBullets (string[]), skills (string[]).
Metadata: ${JSON.stringify(compact)}`;

    return chatJson(endpoint, apiKey, model, systemPrompt(locale), user, (v) =>
      analysisSchema.parse(v),
    );
  },

  async generateWeeklyReport(input): Promise<ReportPayload> {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) throw new Error("AI_API_KEY is not configured");
    const endpoint = `${(process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "")}/chat/completions`;
    const model = process.env.AI_MODEL ?? "gpt-4o-mini";

    const user = `Summarize this week's developer activity. Return JSON with keys:
summary (string), importantCommits (string[]), completedFeatures (string[]),
fixedIssues (string[]), newTech (string[]), achievements (string[]), motivation (string).
Repositories: ${JSON.stringify(input.repos)}. Commits: ${JSON.stringify(input.commits.slice(0, 80))}`;

    return chatJson(endpoint, apiKey, model, systemPrompt(input.locale), user, (v) =>
      reportSchema.parse(v),
    );
  },

  async generateResume(input): Promise<ResumeGenerationPayload> {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) throw new Error("AI_API_KEY is not configured");
    const endpoint = `${(process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "")}/chat/completions`;
    const model = process.env.AI_MODEL ?? "gpt-4o-mini";

    const compact = {
      targetRole: input.targetRole,
      profile: input.profile,
      currentSkills: input.skills.slice(0, 20),
      education: input.education.slice(0, 5).map((e) => ({
        institution: e.institution,
        degree: e.degree,
        startDate: e.startDate,
        endDate: e.endDate,
      })),
      experience: input.experience.slice(0, 8).map((e) => ({
        organization: e.organization,
        title: e.title,
        startDate: e.startDate,
        endDate: e.endDate,
        bullets: e.bullets.slice(0, 4),
      })),
      projects: input.evidenceProjects.slice(0, 8).map((project) => ({
        name: project.name,
        description: project.description.slice(0, 500),
        technologies: project.technologies.slice(0, 12),
        startDate: project.startDate,
        endDate: project.endDate,
        bullets: project.bullets.slice(0, 6),
      })),
    };

    const user = `Create resume content for this developer. Return JSON with keys:
summary (string), projects (array of {name, technologies (string[]), startDate, endDate, bullets (string[])}), skills (string[]).
Rules:
- summary: 1-2 concise sentences for the target role, grounded in the supplied profile, education, experience and project evidence.
- projects: use only the supplied project evidence. Keep project names and technologies as supplied; do not invent dates (use empty strings when unknown). Each bullet should start with a strong action verb and be concise.
- skills: up to 12 skills drawn only from the supplied technologies and current skills.
- Do not invent employers, degrees, dates, metrics, or technologies. Do not return education or experience fields.
- If there is no project evidence, return an empty projects array.
Evidence: ${JSON.stringify(compact)}`;

    return chatJson(
      endpoint,
      apiKey,
      model,
      resumeSystemPrompt(input.locale),
      user,
      (v) => resumeGenerationSchema.parse(v),
    );
  },
};

export function getAiProvider(): AiProvider {
  return process.env.AI_API_KEY ? openAiProvider : demoProvider;
}
