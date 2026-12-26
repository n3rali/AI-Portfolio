import type { Locale } from "@/lib/i18n/locale";

export type LocalizedText = Record<Locale, string>;

export type DemoRepository = {
  id: string;
  name: string;
  fullName: string;
  description: LocalizedText;
  language: string;
  languages: Record<string, number>;
  htmlUrl: string;
  isPrivate: boolean;
  tracked: boolean;
  stars: number;
};

export type DemoCommit = {
  id: string;
  repoId: string;
  message: string;
  author: string;
  date: string; // ISO
  files: string[];
};

export type DemoPullRequest = {
  id: string;
  repoId: string;
  number: number;
  title: string;
  state: "open" | "merged" | "closed";
  date: string;
};

export type DemoAnalysis = {
  repoId: string;
  locale: Locale;
  summary: string;
  objectives: string[];
  technologies: string[];
  features: string[];
  contributions: string[];
  milestones: string[];
  achievements: string[];
  resumeBullets: string[];
  skills: string[];
  provider: "demo" | "ai";
};

export type DemoReport = {
  id: string;
  weekStart: string;
  locale: Locale;
  active: boolean;
  activity: number;
  repos: string[];
  importantCommits: string[];
  completedFeatures: string[];
  fixedIssues: string[];
  newTech: string[];
  summary: string;
  achievements: string[];
  motivation: string;
  provider: "demo" | "ai";
};

export type DemoPortfolioProject = {
  id: string;
  repoId: string;
  title: string;
  description: string;
  goals: string[];
  features: string[];
  contribution: string;
  achievements: string[];
  technologies: string[];
  githubUrl: string;
  demoUrl: string;
  isPublic: boolean;
};

export type ResumeContact = {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
};

export type ResumeEducationEntry = {
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string[];
};

export type ResumeExperienceEntry = {
  organization: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
};

export type ResumeProjectEntry = {
  name: string;
  technologies: string[];
  startDate: string;
  endDate: string;
  bullets: string[];
};

export type DemoResume = {
  locale: Locale;
  targetRole: string;
  summary: string;
  contact: ResumeContact;
  education: ResumeEducationEntry[];
  experience: ResumeExperienceEntry[];
  projects: ResumeProjectEntry[];
  skills: string[];
  provider?: "demo" | "ai";
};

export type DemoProfile = {
  username: string;
  fullName: string;
  headline: string;
  avatarUrl: string;
  publicVisible: boolean;
  notifications: boolean;
  githubConnected: boolean;
  bio: string;
};

export type DemoState = {
  profile: DemoProfile;
  repositories: DemoRepository[];
  commits: DemoCommit[];
  pullRequests: DemoPullRequest[];
  analyses: DemoAnalysis[];
  reports: DemoReport[];
  portfolio: DemoPortfolioProject[];
  resume: DemoResume;
};
