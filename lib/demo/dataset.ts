import type { DemoState } from "./types";

// Fixed reference "today" keeps demo data prerender-safe and deterministic
// (Next Cache Components forbids reading wall-clock time during prerender).
const DEMO_TODAY = new Date(Date.UTC(2026, 11, 25, 12, 0, 0));

const day = (offset: number) => {
  const d = new Date(DEMO_TODAY);
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString();
};

export const DEMO_NOW = DEMO_TODAY;

export const DEMO_USERNAME = "demo";

export function createDemoState(): DemoState {
  return {
    profile: {
      username: DEMO_USERNAME,
      fullName: "Aruzhan Demo",
      headline: "Full-stack developer",
      avatarUrl: "",
      publicVisible: true,
      notifications: true,
      githubConnected: false,
      bio: "Student developer building full-stack web applications with React, Next.js and PostgreSQL.",
    },
    repositories: [
      {
        id: "repo-1",
        name: "taskflow",
        fullName: "demo/taskflow",
        description: {
          kk: "Командалық тапсырмаларды басқаруға арналған веб-қосымша.",
          en: "Web app for managing team tasks and deadlines.",
          ru: "Веб-приложение для управления командными задачами и дедлайнами.",
        },
        language: "TypeScript",
        languages: { TypeScript: 64, CSS: 21, SQL: 15 },
        htmlUrl: "https://github.com/demo/taskflow",
        isPrivate: false,
        tracked: true,
        stars: 14,
      },
      {
        id: "repo-2",
        name: "studytracker",
        fullName: "demo/studytracker",
        description: {
          kk: "Оқу прогрессін бақылайтын жеке жоба.",
          en: "Personal project for tracking study progress.",
          ru: "Личный проект для отслеживания прогресса в учёбе.",
        },
        language: "Python",
        languages: { Python: 78, HTML: 22 },
        htmlUrl: "https://github.com/demo/studytracker",
        isPrivate: false,
        tracked: true,
        stars: 6,
      },
      {
        id: "repo-3",
        name: "campus-notes",
        fullName: "demo/campus-notes",
        description: {
          kk: "Студенттерге арналған конспекттерді бөлісу платформасы.",
          en: "Notes-sharing platform for university students.",
          ru: "Платформа для обмена конспектами между студентами.",
        },
        language: "JavaScript",
        languages: { JavaScript: 58, CSS: 30, HTML: 12 },
        htmlUrl: "https://github.com/demo/campus-notes",
        isPrivate: true,
        tracked: true,
        stars: 3,
      },
    ],
    commits: [
      { id: "c1", repoId: "repo-1", message: "Add JWT authentication and login endpoint", author: "demo", date: day(0), files: ["src/auth/jwt.ts", "app/api/login/route.ts"] },
      { id: "c2", repoId: "repo-1", message: "Validate access tokens in middleware", author: "demo", date: day(0), files: ["middleware.ts"] },
      { id: "c3", repoId: "repo-1", message: "Create kanban board drag and drop", author: "demo", date: day(1), files: ["components/board/Kanban.tsx"] },
      { id: "c4", repoId: "repo-2", message: "Fix database synchronization for study sessions", author: "demo", date: day(2), files: ["app/sync.py", "app/models.py"] },
      { id: "c5", repoId: "repo-2", message: "Add weekly progress chart", author: "demo", date: day(3), files: ["app/charts.py"] },
      { id: "c6", repoId: "repo-3", message: "Improve API error handling and status codes", author: "demo", date: day(4), files: ["server/routes/notes.js", "server/errors.js"] },
      { id: "c7", repoId: "repo-3", message: "Build responsive dashboard components", author: "demo", date: day(6), files: ["src/components/Dashboard.tsx", "src/styles/dashboard.css"] },
      { id: "c8", repoId: "repo-1", message: "Add PostgreSQL indexes for deals table", author: "demo", date: day(8), files: ["db/migrations/003_indexes.sql"] },
      { id: "c9", repoId: "repo-2", message: "Add pomodoro timer", author: "demo", date: day(11), files: ["app/timer.py"] },
      { id: "c10", repoId: "repo-3", message: "Upload note attachments to storage", author: "demo", date: day(14), files: ["server/storage.js"] },
      { id: "c11", repoId: "repo-1", message: "Refactor customer search filter", author: "demo", date: day(18), files: ["src/customers/search.ts"] },
      { id: "c12", repoId: "repo-3", message: "Add role-based access for moderators", author: "demo", date: day(24), files: ["server/auth/roles.js"] },
    ],
    pullRequests: [
      { id: "pr1", repoId: "repo-1", number: 21, title: "JWT auth for API routes", state: "merged", date: day(1) },
      { id: "pr2", repoId: "repo-2", number: 9, title: "Fix study session sync race", state: "merged", date: day(3) },
      { id: "pr3", repoId: "repo-3", number: 14, title: "Responsive dashboard layout", state: "open", date: day(5) },
    ],
    analyses: [
      {
        repoId: "repo-1",
        locale: "en",
        summary:
          "A team task manager built with Next.js and PostgreSQL, covering authentication, a kanban board, and customer search.",
        objectives: [
          "Give small teams a shared place for tasks and deadlines",
          "Secure API access with token-based authentication",
        ],
        technologies: ["TypeScript", "Next.js", "PostgreSQL", "JWT"],
        features: ["JWT authentication", "Kanban board", "Customer search filter", "PostgreSQL indexing"],
        contributions: [
          "Implemented JWT authentication and token validation",
          "Built the drag-and-drop kanban board",
          "Added database indexes for the deals table",
        ],
        milestones: ["Auth flow complete", "Kanban board released", "Search performance improved"],
        achievements: [
          "Implemented JWT-based authentication and improved API security through token validation.",
          "Created a responsive drag-and-drop kanban board.",
        ],
        resumeBullets: [
          "Implemented JWT authentication with server-side token validation in Next.js.",
          "Built a drag-and-drop kanban board for team task management.",
        ],
        skills: ["TypeScript", "Next.js", "PostgreSQL", "Authentication"],
        provider: "demo",
      },
      {
        repoId: "repo-2",
        locale: "en",
        summary:
          "A Python study tracker that records study sessions, fixes synchronization issues, and visualizes weekly progress.",
        objectives: ["Track study time consistently", "Show weekly progress over time"],
        technologies: ["Python", "SQLite", "Charts"],
        features: ["Study session sync", "Weekly progress chart", "Pomodoro timer"],
        contributions: ["Fixed database synchronization for study sessions", "Added a weekly progress chart"],
        milestones: ["Sync bug fixed", "Progress chart shipped"],
        achievements: ["Fixed database synchronization issues in a study tracking app."],
        resumeBullets: ["Fixed a session synchronization bug in a Python study tracker."],
        skills: ["Python", "Debugging", "Data visualization"],
        provider: "demo",
      },
    ],
    reports: [
      {
        id: "r1",
        weekStart: day(6),
        locale: "en",
        active: true,
        activity: 7,
        repos: ["taskflow", "studytracker", "campus-notes"],
        importantCommits: [
          "Add JWT authentication and login endpoint",
          "Fix database synchronization for study sessions",
          "Improve API error handling and status codes",
        ],
        completedFeatures: ["JWT authentication", "Weekly progress chart"],
        fixedIssues: ["Study session sync race"],
        newTech: ["JWT"],
        summary:
          "This week you worked on 3 projects, implemented authentication, and improved database operations.",
        achievements: [
          "Implemented JWT-based authentication and improved API security through token validation.",
          "Fixed database synchronization issues in a study tracking app.",
        ],
        motivation:
          "Your progress is documented — you can now focus on the next milestone.",
        provider: "demo",
      },
    ],
    portfolio: [
      {
        id: "p1",
        repoId: "repo-1",
        title: "TaskFlow",
        description:
          "A team task manager built with Next.js and PostgreSQL, covering authentication, a kanban board, and customer search.",
        goals: ["Shared workspace for team tasks", "Secure token-based API access"],
        features: ["JWT authentication", "Kanban board", "Customer search filter"],
        contribution: "Implemented authentication, kanban board, and database indexing.",
        achievements: ["Implemented JWT-based authentication and token validation."],
        technologies: ["TypeScript", "Next.js", "PostgreSQL", "JWT"],
        githubUrl: "https://github.com/demo/taskflow",
        demoUrl: "",
        isPublic: true,
      },
      {
        id: "p2",
        repoId: "repo-2",
        title: "StudyTracker",
        description:
          "A Python study tracker that records study sessions, fixes synchronization issues, and visualizes weekly progress.",
        goals: ["Track study time consistently", "Show weekly progress over time"],
        features: ["Study session sync", "Weekly progress chart"],
        contribution: "Fixed session synchronization and built the progress chart.",
        achievements: ["Fixed database synchronization issues."],
        technologies: ["Python"],
        githubUrl: "https://github.com/demo/studytracker",
        demoUrl: "",
        isPublic: true,
      },
    ],
    resume: {
      locale: "en",
      targetRole: "Full-stack Developer",
      summary:
        "Full-stack developer focused on building web applications with React, Next.js and PostgreSQL, with a strong interest in clean architecture and secure APIs.",
      contact: {
        name: "Aruzhan Demo",
        email: "aruzhan.demo@example.com",
        phone: "+7 700 000 00 00",
        location: "Almaty, Kazakhstan",
        linkedin: "linkedin.com/in/aruzhan-demo",
        github: "github.com/demo",
        website: "",
      },
      education: [
        {
          institution: "Al-Farabi Kazakh National University",
          degree: "B.Sc. in Computer Science",
          location: "Almaty, Kazakhstan",
          startDate: "2022",
          endDate: "2026",
          details: [
            "Relevant coursework: Data Structures, Databases, Web Development",
            "GPA: 3.8/4.0",
          ],
        },
      ],
      experience: [
        {
          organization: "University Software Club",
          title: "Full-stack Developer",
          location: "Almaty, Kazakhstan",
          startDate: "2024",
          endDate: "Present",
          bullets: [
            "Implemented JWT authentication and server-side token validation for a team task manager.",
            "Built a drag-and-drop kanban board with Next.js and PostgreSQL.",
            "Fixed a session synchronization bug affecting study-session records.",
          ],
        },
      ],
      projects: [
        {
          name: "taskflow",
          technologies: ["TypeScript", "Next.js", "PostgreSQL", "JWT"],
          startDate: "2025",
          endDate: "Present",
          bullets: [
            "Implemented JWT authentication and improved API security through token validation.",
            "Built a responsive drag-and-drop kanban board.",
            "Added PostgreSQL indexes for the deals table.",
          ],
        },
        {
          name: "studytracker",
          technologies: ["Python", "SQLite"],
          startDate: "2025",
          endDate: "",
          bullets: [
            "Fixed database synchronization issues for study sessions.",
            "Added a weekly progress chart.",
          ],
        },
        {
          name: "campus-notes",
          technologies: ["JavaScript", "CSS", "HTML"],
          startDate: "2024",
          endDate: "",
          bullets: [
            "Built responsive dashboard components.",
            "Improved API error handling and status codes.",
          ],
        },
      ],
      skills: [
        "TypeScript",
        "Next.js",
        "React",
        "PostgreSQL",
        "Python",
        "JavaScript",
        "CSS",
        "HTML",
        "Git",
      ],
      provider: "demo",
    },
  };
}
