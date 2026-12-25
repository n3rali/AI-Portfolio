# MASTER PROMPT — DEVFOLIO
## AI-Powered Developer Progress Tracking & Portfolio Platform

You are a senior full-stack developer, software architect, UI/UX designer, and product engineer. Your task is to design and build a complete, modern, responsive website for a startup called **Devfolio**.

You must approach this as a real startup product, not as a basic student landing page or a simple demonstration.

**IMPORTANT WORKFLOW RULE:** First, analyze the requirements and create a detailed development plan. Then follow that plan and implement the entire project autonomously. Do not stop after presenting the plan. Do not ask me questions or wait for approval. Make reasonable technical and design decisions independently.

---

# 1. STARTUP INFORMATION

**Startup name:** Devfolio

**Product category:** AI-powered career development and portfolio automation platform.

**Tagline:** Turn Your Work Into Your Worth.

**Short description:**

Devfolio is an AI-powered platform that automatically tracks developers' work, analyzes their programming projects, visualizes their professional progress, and transforms their everyday coding activity into professional portfolio cases and resume-ready achievements.

### The problem

Students, junior developers, and self-taught programmers constantly work on projects, university assignments, personal applications, and hackathons.

However, they face several problems:

- They often fail to recognize their own professional progress.
- Their achievements remain scattered across GitHub repositories and commits.
- They struggle to describe their actual experience in professional language.
- Creating a portfolio and resume manually takes time and effort.
- When applying for internships or jobs, they have difficulty demonstrating their real skills.
- They sometimes experience burnout because they cannot see how much they have accomplished.

### The solution

Devfolio automates the process of documenting professional development.

The platform connects to GitHub, analyzes repositories and development activity, and uses AI to transform technical information into understandable professional achievements.

It provides:

1. Automatic developer progress tracking.
2. AI-powered project analysis.
3. Weekly progress reports.
4. Automatic portfolio generation.
5. Resume-ready achievement descriptions.
6. Professional profile with a public sharing link.
7. Personal development history and statistics.

**Core philosophy:** Users should focus on building projects. Devfolio should take care of documenting their progress.

---

# 2. FIRST TASK: CREATE A DETAILED DEVELOPMENT PLAN

Before writing application code, inspect the existing project directory and available tools.

Create a file named `DEVELOPMENT_PLAN.md`.

The plan must contain:

- Project overview and objectives.
- Complete feature breakdown.
- Website architecture.
- Recommended technology stack.
- Frontend component structure.
- Backend architecture.
- Database schema.
- Authentication strategy.
- GitHub API integration strategy.
- AI integration strategy.
- Page-by-page implementation plan.
- UI/UX design system.
- Security considerations.
- Testing strategy.
- Deployment instructions.
- Development milestones and priorities.

Organize the plan into implementation phases.

After creating the plan, immediately begin implementation.

Do not wait for user approval.

Keep `DEVELOPMENT_PLAN.md` updated if implementation decisions change.

---

# 3. TECHNOLOGY STACK

Choose a modern, reliable stack optimized for fast development.

Preferred technologies:

**Frontend:**
- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide icons
- Recharts for data visualization

**Backend:**
- Next.js API routes or a separate backend if justified.
- TypeScript or Python.
- REST API architecture.

**Database:**
- PostgreSQL.
- Supabase is preferred for database and authentication.

**Authentication:**
- GitHub OAuth.
- Secure session management.

**AI:**
- OpenAI API or another compatible LLM provider.
- Structured JSON outputs.
- Modular AI service architecture.

**Deployment:**
- Vercel for frontend and application hosting.
- Supabase for database and authentication.

You may adjust the stack if there is a strong technical reason, but prioritize simplicity, maintainability, and working functionality.

Do not introduce unnecessary dependencies.

---

# 4. BRAND IDENTITY AND VISUAL DESIGN

Create a premium, modern SaaS visual identity.

Devfolio should look like a serious international technology startup.

### Design direction

Visual references:
- Linear
- Vercel
- Raycast
- Stripe
- GitHub
- Modern developer dashboards

### Design requirements

- Clean and minimal interface.
- Professional typography.
- Excellent spacing and visual hierarchy.
- Subtle animations and transitions.
- Carefully designed cards.
- Modern charts and graphs.
- Consistent border radius.
- Responsive layouts.
- Excellent dark mode.
- Light mode support if practical.

Suggested palette:
- Background: #09090B
- Secondary background: #111114
- Card background: #18181B
- Primary accent: #8B5CF6
- Secondary accent: #6366F1
- Main text: #FAFAFA
- Muted text: #A1A1AA
- Borders: #27272A

You may refine these colors to create a cohesive visual identity.

Avoid:
- Generic AI-generated landing page aesthetics.
- Excessive gradients.
- Too many glowing effects.
- Unnecessary decorative elements.
- Oversized headings everywhere.
- Random emojis.
- Inconsistent components.

The website must feel like a real commercial SaaS product.

### LOGO PLACEHOLDER — IMPORTANT

Prepare a dedicated space for the official Devfolio startup logo.

The logo will be provided separately as a PNG image.

Requirements:

- Create a reusable logo component.
- Use an image asset path such as `/public/images/devfolio-logo.png`.
- Reserve appropriate space for the logo in the navbar, sidebar, login screen, and footer.
- Preserve the original image proportions.
- Use `object-contain`.
- Do not create a replacement logo.
- Do not generate a random icon or use text as a permanent substitute.
- If the PNG is not available yet, display a clean temporary placeholder with the text "DEVFOLIO".
- Make replacing the placeholder with the final PNG straightforward.

---

# 5. WEBSITE STRUCTURE

Build the following pages and sections.

## A. Public Landing Page

Route: `/`

Create a premium marketing landing page.

### Navigation
- Logo placeholder.
- Features.
- How it works.
- Pricing.
- FAQ.
- Sign in.
- Get started.

### Hero section

Main headline:

"Your Work Deserves to Be Seen."

Supporting text:

"Turn your everyday coding activity into measurable progress, professional achievements, and a portfolio that speaks for itself."

Primary CTA: "Get Started"

Secondary CTA: "Explore Features"

Include a visually impressive product dashboard preview.

The dashboard preview should demonstrate:
- Weekly progress.
- Recent development activity.
- Project statistics.
- AI-generated achievements.
- Portfolio preview.

### Problem section

Explain the difficulties developers face:

- Forgotten achievements.
- Scattered project history.
- Empty resumes.
- Invisible progress.
- Time-consuming portfolio creation.

### Solution section

Present Devfolio as one platform that automatically converts development activity into career assets.

### Features section

Show the main platform capabilities:

1. Smart GitHub Integration.
2. AI Project Analysis.
3. Progress Tracking.
4. Weekly Reports.
5. Portfolio Generator.
6. Resume Builder.

### How it works

Show a clear four-step process:

1. Connect your GitHub account.
2. Select your repositories.
3. Let AI analyze your development activity.
4. Receive progress reports and a professional portfolio.

### Pricing

Create three pricing tiers:

**Free**
- Up to 2 projects.
- Basic progress tracking.
- Basic portfolio.
- Weekly summaries.

**Pro**
- Unlimited projects.
- Advanced AI analysis.
- Detailed progress analytics.
- Resume-ready descriptions.
- Portfolio customization.

**Premium**
- Everything in Pro.
- PDF resume export.
- Job-description-based resume adaptation.
- Advanced integrations.
- Custom portfolio domain.

Use placeholder pricing that can easily be changed later. Do not implement real payments unless payment credentials are available.

### FAQ

Include questions about:
- How GitHub integration works.
- What information Devfolio analyzes.
- How AI generates portfolio descriptions.
- Whether private repositories are supported.
- Whether users can edit generated content.
- How personal data is protected.

### Footer

Include:
- Logo placeholder.
- Product links.
- Company links.
- Legal links.
- Social links placeholders.
- Copyright information.

---

# 6. AUTHENTICATION

Routes:
- `/login`
- `/register`
- `/auth/callback`

Implement:

- GitHub OAuth login.
- Email authentication if supported by the chosen provider.
- Secure session handling.
- Logout.
- Protected dashboard routes.
- Proper error and loading states.

Users should not be able to access private dashboard information without authentication.

If OAuth credentials are unavailable, create the complete integration structure and clearly document how to configure it. Never pretend that real OAuth is working when it is not.

---

# 7. MAIN APPLICATION DASHBOARD

Route: `/dashboard`

Build a professional dashboard with a sidebar.

### Sidebar

- Overview.
- My Projects.
- Activity.
- AI Insights.
- Portfolio.
- Resume Builder.
- Settings.

Include the logo placeholder at the top.

### Overview page

Display:

- Welcome message.
- Total projects.
- Total commits.
- Active repositories.
- Weekly development activity.
- Skills detected.
- Recent achievements.
- Latest AI-generated report.

Use realistic sample data for demonstration, clearly separated from real user data.

### Progress visualization

Create charts for:

- Weekly activity.
- Monthly development activity.
- Commit history.
- Project contribution distribution.

Do not use commit counts or lines of code as direct measures of programming skill. Present them as activity indicators.

### Recent achievements

Example:

- Implemented user authentication.
- Fixed database synchronization issues.
- Created responsive dashboard components.
- Improved API error handling.

These are illustrative examples only. Real AI-generated achievements must be grounded in repository data.

---

# 8. GITHUB INTEGRATION

Create a GitHub integration system.

Users should be able to:

- Connect their GitHub account.
- View available repositories.
- Select repositories to track.
- Synchronize repository information.
- View commit history.
- View Pull Requests.
- View project descriptions.
- Inspect development activity.

Collect relevant metadata:

- Repository name.
- Repository description.
- Programming languages.
- Commit messages.
- Commit timestamps.
- Changed file names.
- Pull Request titles and descriptions.
- README content.
- Dependency manifests.

Use incremental synchronization rather than repeatedly downloading all repository information.

Do not send entire repositories or unnecessary source code to the AI model.

Respect GitHub permissions, API rate limits, and private repository access rules.

---

# 9. AI ANALYSIS ENGINE

This is one of the most important features.

Create a modular AI service that converts GitHub activity into meaningful professional information.

### Input

- Commit messages.
- Changed file names.
- Pull Request information.
- Repository descriptions.
- README content.
- Technology stack information.

### Output

The AI should generate structured information:

- Project summary.
- Main project objectives.
- Technologies used.
- Identified features.
- Technical contributions.
- Development milestones.
- Professional achievements.
- Resume-ready bullet points.
- Suggested skills.

### Example

Input:

"Added JWT authentication, created login endpoint, fixed token validation."

AI output:

"Implemented JWT-based authentication and improved API security through token validation."

### Important AI rules

- Never invent accomplishments.
- Never claim the user implemented something without evidence.
- Distinguish between confirmed information and AI-generated interpretations.
- Allow users to edit generated descriptions.
- Return structured JSON.
- Handle API errors and unavailable models gracefully.

Use a provider abstraction so the AI model can be changed later.

---

# 10. WEEKLY PROGRESS REPORTS

Create a weekly reporting feature.

Each report should include:

- Total activity during the week.
- Repositories worked on.
- Important commits.
- Completed features.
- Fixed issues.
- New technologies encountered.
- AI-generated summary.
- Achievements worth adding to the portfolio.

Include a positive but realistic motivational section.

Example:

"This week you worked on 2 projects, implemented authentication, and improved your application's database operations. Your progress is documented — you can now focus on the next milestone."

Do not shame users for inactivity.

Add a neutral "Rest / Study Break" status for periods without development activity.

---

# 11. PORTFOLIO GENERATOR

Route: `/portfolio`

Allow users to generate a professional portfolio from their analyzed projects.

Each project card should include:

- Project name.
- Description.
- Technologies.
- Project goals.
- Main features.
- Personal contribution.
- Development achievements.
- GitHub repository link.
- Live demo link if available.

Provide:
- Edit functionality.
- Preview mode.
- Public/private visibility settings.
- Copy Markdown.
- Public sharing link.

Create a public profile route:

`/u/[username]`

The public profile should look like a professional developer portfolio.

It must be visually attractive, responsive, and suitable for sharing with recruiters.

Do not expose private repository information or confidential data.

---

# 12. RESUME BUILDER

Route: `/resume`

Build a resume-generation interface.

Features:

- Generate professional summaries.
- Generate experience descriptions.
- Convert project contributions into resume bullet points.
- Organize detected technical skills.
- Edit generated content.
- Copy formatted text.
- Export PDF if practical.

Include an optional feature for adapting resume descriptions to a job vacancy.

The generated content must remain editable and factually grounded.

---

# 13. SETTINGS AND USER PROFILE

Route: `/settings`

Include:

- Profile information.
- Username.
- Profile photo.
- GitHub connection status.
- Connected repositories.
- Notification preferences.
- Privacy settings.
- Account management.

---

# 14. DATABASE DESIGN

Design a normalized database.

Consider these entities:

- Users.
- Profiles.
- GitHub Accounts.
- Repositories.
- Commits.
- Pull Requests.
- Synchronization History.
- AI Analyses.
- Achievements.
- Weekly Reports.
- Portfolio Projects.
- Resume Documents.
- User Settings.

Use appropriate relationships, indexes, constraints, and timestamps.

Implement Row Level Security if using Supabase.

Users must only access their own private data.

---

# 15. RESPONSIVENESS AND UX

The website must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Requirements:

- Responsive sidebar.
- Mobile navigation.
- Responsive charts.
- Properly sized buttons.
- Accessible form elements.
- Keyboard navigation.
- Loading skeletons.
- Empty states.
- Error messages.
- Success notifications.
- Confirmation dialogs for destructive actions.

Every major interaction should have a meaningful result.

Do not create decorative buttons that do nothing.

---

# 16. DEMO MODE AND SAMPLE DATA

The website should be demonstrable even without GitHub OAuth or AI API credentials.

Create a demo account or clearly labeled demo mode.

Include sample information:

- 3 repositories.
- Different programming languages.
- Sample commits.
- Several achievements.
- Weekly progress report.
- AI-generated portfolio examples.

Clearly distinguish sample data from actual synchronized user data.

Do not pretend demo data represents real GitHub activity.

---

# 17. SECURITY AND RELIABILITY

Implement:

- Environment variables for all secrets.
- Secure OAuth handling.
- Input validation.
- Server-side authorization.
- Database access protection.
- Safe error handling.
- Rate limiting where appropriate.
- Secure handling of GitHub tokens.
- Protection against unauthorized public profile access.

Never expose API keys, OAuth secrets, or access tokens in frontend code.

Create `.env.example` with all required environment variables.

---

# 18. TESTING

Test the major application flows:

1. Landing page navigation.
2. Registration and login.
3. Protected dashboard access.
4. GitHub connection flow.
5. Repository selection.
6. Data synchronization.
7. AI analysis.
8. Weekly report generation.
9. Portfolio creation.
10. Resume generation.
11. Public profile visibility.
12. Responsive layouts.

Fix errors before considering the project complete.

---

# 19. FINAL DELIVERABLES

The final project must contain:

- Complete source code.
- `DEVELOPMENT_PLAN.md`.
- `README.md`.
- `.env.example`.
- Database schema and migrations.
- Clear installation instructions.
- Development startup instructions.
- Deployment instructions.
- Demo mode.
- Working frontend.
- Backend integration.
- Responsive design.

README must explain:

- What Devfolio is.
- Main features.
- Technology stack.
- Project structure.
- How to install dependencies.
- How to configure environment variables.
- How to run locally.
- How to configure GitHub OAuth.
- How to configure the AI provider.
- How to deploy.

---

# 20. EXECUTION INSTRUCTIONS — READ CAREFULLY

Follow this order:

**PHASE 1 — Analysis**
- Inspect the existing files.
- Understand the environment.
- Identify available dependencies and tools.
- Create `DEVELOPMENT_PLAN.md`.

**PHASE 2 — Foundation**
- Initialize the project.
- Configure the technology stack.
- Create the design system.
- Implement shared components.
- Prepare the logo placeholder.

**PHASE 3 — Public Website**
- Build the landing page.
- Implement navigation.
- Create feature sections.
- Add pricing and FAQ.

**PHASE 4 — Application**
- Implement authentication architecture.
- Build dashboard.
- Build projects and activity pages.
- Implement settings.

**PHASE 5 — Integrations**
- Implement GitHub integration.
- Build synchronization.
- Implement AI analysis.
- Add weekly reports.

**PHASE 6 — Career Tools**
- Build portfolio generator.
- Build public profiles.
- Implement resume builder.

**PHASE 7 — Finalization**
- Test all features.
- Fix bugs.
- Check responsiveness.
- Improve performance.
- Complete documentation.

### NON-NEGOTIABLE RULES

1. Do not stop after creating the development plan.
2. Do not ask me to approve individual phases.
3. Do not ask unnecessary questions.
4. Make reasonable decisions independently.
5. Prioritize a working MVP over unnecessary complexity.
6. Do not leave major features as non-functional UI placeholders.
7. If external credentials are missing, implement the integration structure and a clearly labeled demo mode.
8. Do not fabricate successful API connections.
9. Keep the code organized and maintainable.
10. Follow the development plan until the project is complete.

**Start by inspecting the project directory and creating `DEVELOPMENT_PLAN.md`. Then immediately begin building Devfolio.**

Your final objective is a polished, functional AI-powered SaaS MVP that could realistically be presented to potential users, startup judges, or investors.

# MULTILINGUAL SUPPORT — MANDATORY

Devfolio must support three complete interface languages:

1. **Kazakh (Қазақша) — `kk`**
2. **English — `en`**
3. **Russian (Русский) — `ru`**

### Language switcher

Add a language selector to:
- Landing page navigation.
- Application dashboard.
- Mobile navigation.
- Authentication pages.

Display language names clearly: Қазақша / English / Русский.

### Translation requirements

Translate the entire website, including:

- Navigation and menus.
- Landing page content.
- Buttons and forms.
- Dashboard.
- Project descriptions and statistics labels.
- AI insights.
- Weekly progress reports.
- Portfolio pages.
- Resume builder.
- Pricing plans.
- FAQ.
- Notifications.
- Error and success messages.
- Settings.
- Authentication screens.

Do not translate only the landing page. Every application section must support all three languages.

### Technical implementation

- Use a proper internationalization (i18n) library compatible with Next.js.
- Keep translations in separate JSON files:
  - `messages/kk.json`
  - `messages/en.json`
  - `messages/ru.json`
- Never hardcode interface text directly into components.
- Use translation keys.
- Preserve the selected language when navigating between pages.
- Support language-specific public profile URLs if appropriate.
- Default language: Kazakh.
- Allow users to change their language at any time.

### AI multilingual support

The AI analysis engine must support all three languages.

Users should be able to:
- Generate project descriptions in Kazakh, English, or Russian.
- Generate weekly reports in their selected language.
- Create portfolio descriptions in their selected language.
- Generate resume content in their selected language.

The AI must produce natural, grammatically correct translations rather than literal word-for-word translations.

### Quality requirements

- No untranslated interface elements.
- No mixed-language sentences.
- Consistent terminology across the platform.
- Proper Kazakh characters (ә, ғ, қ, ң, ө, ұ, ү, һ, і).
- Correct Russian typography.
- English terminology appropriate for the technology industry.

Test every major page in all three languages before completion.
