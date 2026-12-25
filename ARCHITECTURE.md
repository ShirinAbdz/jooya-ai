# Jooya AI — Project Architecture

## 1. Project Overview

Jooya AI is a bilingual AI-powered recruitment platform built with Next.js.

The platform connects job seekers and employers through:

- Job discovery
- Resume management
- AI-powered resume analysis
- Job matching
- Application management
- Employer recruitment tools
- AI-assisted candidate evaluation

The application supports Persian and English and provides separate experiences for job seekers and employers.

### Architecture Goals

- Maintain clear separation of responsibilities.
- Keep UI components reusable.
- Separate business logic from presentation.
- Keep API and database operations organized.
- Avoid unnecessary complexity.
- Preserve existing architecture when adding new features.
- Make future development predictable and maintainable.

---

## 2. Technology Stack

### Active Application Stack

- Next.js App Router, React, TypeScript, Tailwind CSS, and next-intl.
- Supabase for authentication and database access.
- Vercel AI SDK (`ai`) with the Groq provider configured in
  `src/lib/ai/model.ts`.
- Base UI primitives, with shadcn-style component patterns.

### Installed but Not Used as a Data-Fetching Layer

- `@tanstack/react-query` is installed and `QueryClientProvider` is mounted by
  `src/components/providers.tsx`, but no query hooks are currently used in
  `src/`.
- Zustand is installed, but no source imports were found.
- `@ai-sdk/google` is installed, but no source imports were found; the
  configured provider is Groq.
- Redux Toolkit is neither installed nor used.

Verify `package.json` and source imports before relying on any dependency or
assuming a library is actively used.

---

## 3. High-Level Architecture

The application follows a feature-oriented structure within the Next.js App Router.

The main responsibilities are separated into:

1. Application routes and layouts
2. UI components
3. Shared components
4. Business logic and utilities
5. Authentication
6. Database integration
7. AI integration
8. Internationalization

### Conceptual Architecture

```text
                  Jooya AI
                      |
          Next.js App Router
                      |
          +-----------+-----------+
          |                       |
      Public Pages            Dashboard
          |                       |
     Landing / Jobs        +------+------+
     Companies / Auth      |             |
                         Seeker       Employer
                           |             |
                           +------+------+
                                  |
                         Feature Components
                                  |
                    Shared UI Components
                                  |
                    Business Logic / Lib
                         |            |
                      Supabase      AI Layer
                         |            |
                       Database   AI Provider
```

This is a conceptual representation of responsibilities, not a claim about runtime execution order.

---

## 4. Project Directory Structure

The following describes the existing structure observed in the project.

```text
src/
│
├── app/
│   ├── [locale]/
│   │   ├── about/
│   │   ├── auth/
│   │   ├── companies/
│   │   ├── dashboard/
│   │   │   ├── employer/
│   │   │   └── seeker/
│   │   ├── jobs/
│   │   ├── login/
│   │   ├── signup/
│   │   ├── privacy/
│   │   ├── welcome/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── api/
│   │   ├── ai/
│   │   ├── application/
│   │   ├── cron/
│   │   └── resumes/
│   │
│   └── globals.css
│
├── components/
│   ├── auth/
│   ├── dashboard/
│   ├── jobs/
│   ├── landing/
│   ├── layout/
│   ├── privacy/
│   ├── shared/
│   ├── technologies/
│   └── ui/
│
├── i18n/
│
├── lib/
│   ├── ai/
│   │   └── agents/
│   ├── auth/
│   ├── hooks/
│   ├── jobs/
│   │   └── aggregator/
│   ├── sample/
│   ├── supabase/
│   └── validations/
│
└── proxy.ts
```

The repository also contains `messages/en.json`, `messages/fa.json`, and
`supabase/migrations/`. Migration files being present does not establish that
they have been applied to a remote Supabase project. This tree shows the main
source areas, not every file.

Do not reorganize the directory structure without a clear reason and approval.

---

## 5. Application Layer — App Router

Location:

`src/app/`

This layer contains route definitions, layouts, pages, loading states, and API route handlers.

### Locale-Based Routing

Location:

`src/app/[locale]/`

The application uses locale-based routing.

Supported locales:

- fa
- en

Default locale:

- fa

All user-facing pages should respect the active locale and direction.

### Public Routes

Current localized page routes:

- `/[locale]`
- `/[locale]/about`
- `/[locale]/jobs`
- `/[locale]/jobs/[id]`
- `/[locale]/companies/[slug]`
- `/[locale]/login`
- `/[locale]/signup`
- `/[locale]/privacy`
- `/[locale]/welcome`

The locale-scoped authentication callback is a route handler, not a page:

- `/[locale]/auth/callback` (`src/app/[locale]/auth/callback/route.ts`)

This route inventory was checked against current `page.tsx`, `layout.tsx`,
`loading.tsx`, and `route.ts` files; it describes source routes, not whether a
deployed environment is currently reachable.

### Dashboard Routes

The dashboard is separated by user role.

#### Job Seeker

Current pages under `/[locale]/dashboard/seeker/`:

- Overview (`/`)
- Profile (`/profile`)
- Agents (`/agents`)
- Applications (`/applications`)
- Recommendations (`/recommendations`)
- Resume analysis (`/resume-analysis`)
- Resumes (`/resumes`)
- Saved jobs (`/saved-jobs`)

#### Employer

Current pages under `/[locale]/dashboard/employer/`:

- Overview (`/`)
- Profile (`/profile`)
- Agents (`/agents`)
- Candidates (`/candidates`)
- Jobs (`/jobs`)
- Job creation (`/jobs/new`)
- Job editing (`/jobs/[id]/edit`)
- Applicants (`/jobs/[id]/applicants`)

### Layout Responsibilities

- `src/app/[locale]/layout.tsx`: Locale-level application layout.
- `src/app/[locale]/dashboard/layout.tsx`: Shared dashboard layout.
- Route-specific `page.tsx`: Page-level composition.
- `loading.tsx`: Route-level loading UI where implemented.

Current loading files are under `/[locale]/jobs` and
`/[locale]/dashboard` (including its seeker and employer segments).

Rules:

- Keep route files focused on page composition.
- Extract reusable UI into components.
- Avoid placing large amounts of unrelated business logic inside page components.
- Reuse shared layouts.
- Follow the existing routing conventions.

---

## 6. API Layer

Location:

`src/app/api/`

API route handlers provide server-side endpoints.

Existing API areas include:

### AI Endpoints

Location:

`src/app/api/ai/`

Current route handlers:

- `/api/ai/application-coach`
- `/api/ai/candidate-evaluator`
- `/api/ai/candidate-finder`
- `/api/ai/job-matcher`
- `/api/ai/job-writer`
- `/api/ai/resume-analyzer`
- `/api/ai/resume-screener`
- `/api/ai/resume-tailor/start`
- `/api/ai/resume-tailor/finish`

### Application Endpoints

Location:

`src/app/api/application/`

Current route handlers:

- `/api/application`
- `/api/application/[id]/resume`

### Resume Endpoints

Location:

`src/app/api/resumes/`

Current route handlers:

- `/api/resumes`
- `/api/resumes/[id]`

### Cron Endpoints

Location:

`src/app/api/cron/`

Current job synchronization endpoint:

- `/api/cron/sync-jobs`

### API Rules

- Keep sensitive operations on the server.
- Validate request data.
- Validate external responses.
- Follow existing authentication and authorization patterns.
- Return consistent and meaningful errors.
- Handle unexpected failures.
- Avoid duplicating business logic across route handlers.
- Do not expose private credentials to the client.

Before adding an endpoint, inspect existing routes to identify reusable logic.

---

## 7. Component Layer

Location:

`src/components/`

Components are organized by responsibility and feature.

### Auth Components

Location:

`src/components/auth/`

Existing components:

- AuthShell.tsx
- LoginForm.tsx
- SignupForm.tsx

Responsible for authentication-related UI.

### Dashboard Components

Location:

`src/components/dashboard/`

Contains dashboard-related components for both job seekers and employers.

Current components:

- AgentSectionNavigation.tsx
- AgentsGrid.tsx
- ApplicantResume.tsx
- ApplicationCoachCard.tsx
- ApplicationsList.tsx
- ApplicationStatusSelect.tsx
- DashboardShell.tsx
- EmployerAgentsWorkspace.tsx
- EmployerProfileForm.tsx
- HiringTrend.tsx
- JobMatcherCard.tsx
- PageLoading.tsx
- ResumeAnalyzerCard.tsx
- ResumesManager.tsx
- ResumeTailorCard.tsx
- ResumeUploader.tsx
- SeekerProfileForm.tsx

The `dashboard/jobs/` subdirectory contains CloseJobButton.tsx, JobBrowser.tsx,
JobCard.tsx, and JobForm.tsx.

### Job Components

Location:

`src/components/jobs/`

Current components: ApplyJobForm.tsx, JobBrowser.tsx, JobCard.tsx, and
SaveJobButton.tsx.

Shared job type: `src/components/jobs/types.ts` defines the `PublicJob` type.

Responsible for job discovery and job-related UI.

### Landing Components

Location:

`src/components/landing/`

Contains public landing page sections.

Current components: AgentsSection.tsx, BenefitsSection.tsx,
HowItWorksSection.tsx, PhonePreview.tsx, and SectionHeading.tsx.

### Layout Components

Location:

`src/components/layout/`

Contains shared navigation and application layout elements.

Current components: Footer.tsx, Header.tsx, LangSwitch.tsx, SiteChrome.tsx,
and ThemeToggle.tsx.

### Shared Components

Location:

`src/components/shared/`

Contains reusable application-wide components.

Current components: Brand.tsx, JobRow.tsx, Mascot.tsx, RelativeDate.tsx,
ScrollReveal.tsx, and Surface.tsx. Surface.tsx also exports PageTitle,
IconTile, and ProgressRing.

### UI Components

Location:

`src/components/ui/`

Contains low-level reusable UI primitives.

Current primitives: avatar.tsx, badge.tsx, button.tsx, card.tsx, dialog.tsx,
dropdown-menu.tsx, input.tsx, label.tsx, sheet.tsx, and textarea.tsx.

Other files: `providers.tsx` and `privacy/PrivacyAccordion.tsx`. A
`components/technologies/` directory exists, but no component files or matching
localized App Router page were present in the current inventory.

### Component Rules

- Keep components focused on a clear responsibility.
- Reuse existing components before creating new ones.
- Separate presentation from business logic when appropriate.
- Avoid unnecessary prop complexity.
- Avoid duplicating similar components.
- Follow DESIGN_SYSTEM.md.
- Do not introduce new component libraries without approval.

---

## 8. Business Logic and Shared Utilities

Location:

`src/lib/`

This directory contains reusable application logic, utilities, integrations, and validation.

### AI Logic

Location:

`src/lib/ai/`

Existing modules include:

- authorize-agent.ts
- get-candidate-profile.ts
- log.ts
- merge-resume.ts
- model.ts
- parse-resume.ts
- pdf-text.ts
- schemas.ts
- text.ts
- tools.ts
- types.ts

Responsibilities include AI-related utilities, schemas, model integration, resume processing, and agent tools.

Keep AI-specific logic separate from UI components.

#### Agent Implementations

Location: `src/lib/ai/agents/`

- `job-matcher.ts`: searches published Jooya jobs through `makeJobTools`,
  calculates skill overlap, and returns recommendations based on the candidate
  profile.
- `resume-analyzer.ts`: analyzes parsed resume content and filters unsupported
  evidence and unreliable feedback.
- `resume-screener.ts`: creates a job rubric, scores resumes with bounded
  parallel work, and ranks them to assist human review; it does not make hiring
  decisions.
- `resume-tailor.ts`: two-phase tailoring flow. It stores a run and questions,
  then proposes changes based on resume content and user answers and verifies
  the changes before returning them.
- `recruitment.ts`: job draft writing, job criteria extraction, candidate
  matching, application coaching, and candidate evaluation.

These modules are invoked by the server routes under `src/app/api/ai/`.

#### Shared AI Modules

- `model.ts` configures the Groq provider and `AI_MODEL` selection.
- `schemas.ts` defines Zod schemas for parsed resumes and structured agent
  inputs and outputs.
- `tools.ts` provides Supabase-backed published-job search, retrieval, and
  skill-match tools for the job matcher.
- `text.ts`, `pdf-text.ts`, and `parse-resume.ts` provide resume text
  conversion, normalization, matching helpers, PDF text normalization, and
  resume parsing.
- `authorize-agent.ts` and `log.ts` provide shared agent authorization and run
  logging.

### Authentication

Location:

`src/lib/auth/`

Existing modules:

- current-user
- require-dashboard-role

Use these existing authentication and authorization helpers where appropriate.

Do not introduce a separate authentication mechanism without approval.

### Supabase Integration

Location:

`src/lib/supabase/`

Existing modules:

- client.ts
- server.ts
- admin.ts

Use the appropriate existing Supabase client depending on the execution context.

Rules:

- Client-side operations must use the existing browser client.
- Server-side operations must use the existing server client.
- Administrative operations must remain server-side.
- Never expose service-role credentials.
- Follow existing authorization and access-control patterns.

### Validation

Location:

`src/lib/validations/`

Existing modules:

- auth.ts
- job.ts
- profile.ts

Reuse existing validation schemas when applicable.

Do not duplicate validation rules unnecessarily.

### Jobs

Job-related code is in `src/lib/jobs/` and `src/lib/jobs/aggregator/`.

The aggregator currently provides:

- `types.ts`: external job and adapter contracts.
- `sources/index.ts`: calls registered source adapters with
  `Promise.allSettled`; `jobSourceAdapters` is currently an empty array, so no
  external source is connected.
- `normalize.ts` and `deduplicate.ts`: input normalization and within-batch
  deduplication.
- `sync-jobs.ts`: server-only administrative writes for external jobs, source
  identity matching, and expiry metadata.
- `/api/cron/sync-jobs`: bearer-secret-protected handler that fetches registered
  adapters and passes their jobs to the synchronizer.

The synchronization infrastructure exists, but with no registered adapters the
cron route does not fetch jobs from any external provider. Do not describe an
external integration as operational until an adapter is implemented and
configured.

### Hooks

Location:

`src/lib/hooks/`

Contains reusable application hooks.

### Utilities

Examples:

- `src/lib/utils.ts`
- `src/lib/format-salary.ts`
- `src/lib/format-relative-date.ts`

Reuse existing utilities instead of implementing duplicate formatting or helper functions.

---

## 9. Data and Database Layer

The application uses Supabase for backend and database integration.

Database operations should follow the existing Supabase client architecture.

Important rules:

- Respect existing database access patterns.
- Do not bypass authentication or authorization.
- Validate data before persistence.
- Avoid duplicating database queries.
- Keep server-only operations on the server.
- Do not assume database columns or relationships without inspecting the existing schema or queries.
- Do not use sample data as production data.

### Current Data Sources

Supabase-backed features verified in the current routes and components include
authentication/profile lookup, public job listing and details, seeker and
employer dashboards, applications, saved jobs, resumes, job management,
candidate/applicant data, and agent run operations. Queries use tables or views
such as `profiles`, `seeker_profiles`, `jobs`, `public_jobs`, `applications`,
`saved_jobs`, `resumes`, `tailor_runs`, and `agent_runs`. Inspect the current
queries and migrations before relying on exact schema details. These paths are
wired to Supabase in source; this document does not verify deployed credentials,
remote schema state, or live data availability.

Sample-backed areas still present:

- `src/app/[locale]/dashboard/seeker/recommendations/page.tsx` renders
  `sampleJobs`; it is not a real personalized recommendation query.
- `src/app/[locale]/companies/[slug]/page.tsx` hardcodes the TechNova profile
  and statistics and renders sample jobs through
  `src/components/shared/JobRow.tsx`; this is not verified production
  company/job data.
- `src/components/dashboard/HiringTrend.tsx` displays a hardcoded illustrative
  trend labeled “Sample” on the employer dashboard; the surrounding job and
  application counts are queried from Supabase.
- `src/components/landing/PhonePreview.tsx` draws illustrative placeholder
  screens, not screenshots or live user data.
- `src/lib/sample/data.ts` declares `sampleCandidates`, but no consumer was
  found in `src/`.

Treat these areas as sample UI until their pages are connected to real records.

When introducing a new data operation:

1. Inspect similar existing operations.
2. Identify the appropriate execution environment.
3. Check authentication and authorization requirements.
4. Validate input and output.
5. Handle errors and empty results.
6. Follow existing conventions.

---

## 10. AI Integration Architecture

AI-related code is separated into server routes, agent implementations, and
shared utilities.

### AI API Routes

See the API Layer section for the current endpoint inventory.

### AI Shared Logic

Location:

`src/lib/ai/`

`src/lib/ai/agents/` contains the concrete flows described in the AI Logic
section. Shared model selection, structured-output schemas, Supabase job tools,
resume parsing/text utilities, authorization, and run logging live in
`src/lib/ai/`.

### AI Development Rules

- Keep AI credentials server-side.
- Validate model responses.
- Use existing schemas.
- Handle timeouts and failures.
- Do not trust model output without validation.
- Do not present mock responses as real AI results.
- Keep UI components independent of provider-specific implementation details.
- Avoid duplicating model integration logic.

When adding a new AI feature, inspect existing AI routes and shared AI utilities before implementing anything.

---

## 11. Internationalization Architecture

Location:

`src/i18n/`

Existing modules:

- routing.ts
- request.ts
- navigation.ts

The application uses next-intl.

Translation messages are stored in:

- `messages/fa.json`
- `messages/en.json`

### Rules

- Use existing next-intl navigation helpers.
- Do not hardcode user-facing text.
- Preserve locale-based routes.
- Support RTL and LTR.
- Keep translation keys organized by feature.
- Avoid duplicating translation keys.
- Do not change locale configuration without approval.

---

## 12. State Management and Data Fetching

React state and feature-local hooks are used in the inspected UI. React Query is
installed and its `QueryClientProvider` is mounted in
`src/components/providers.tsx`, but no query hooks are currently used in
`src/`. Zustand is installed but has no detected source imports. Redux Toolkit
is neither installed nor used.

Rules:

- Inspect existing patterns before introducing state management.
- Avoid duplicated sources of truth.
- Avoid unnecessary useEffect hooks.
- Keep server state and local UI state appropriately separated.
- Do not introduce another state management library without approval.

---

## 13. Client and Server Boundaries

The application uses the Next.js App Router.

When creating or modifying components:

- Prefer Server Components when client-side interactivity is not required.
- Use Client Components when browser APIs, local state, event handlers, or client-side hooks are needed.
- Keep server-only credentials and operations out of client bundles.
- Avoid moving entire component trees to the client unnecessarily.
- Respect existing server/client boundaries.

Before changing a component's execution environment, inspect its imports and dependencies.

---

## 14. Error and Loading States

Every feature that involves asynchronous operations should handle relevant states.

Consider:

- Initial loading
- Pending submission
- Empty results
- API errors
- Authentication failures
- Validation errors
- Successful completion
- Unexpected failures

Reuse existing loading components and feedback patterns where appropriate.

Do not silently ignore errors.

---

## 15. Development Workflow for AI Agents

Before implementing a new feature:

### Step 1 — Understand

- Read AGENTS.md.
- Read DESIGN_SYSTEM.md.
- Read ARCHITECTURE.md.
- Inspect the relevant existing files.
- Understand existing implementation patterns.

### Step 2 — Plan

- Identify the correct location for the new code.
- Identify reusable components and utilities.
- Identify required API or database changes.
- Identify potential side effects.
- Explain the implementation plan in Persian.

### Step 3 — Approval

- Present the plan.
- List files that will be modified.
- Wait for approval before major changes.

### Step 4 — Implement

- Follow existing architecture.
- Reuse existing code.
- Avoid unrelated modifications.
- Do not introduce dependencies without approval.

### Step 5 — Validate

- Run relevant TypeScript checks.
- Run available tests.
- Check affected routes.
- Check RTL and LTR behavior when UI is involved.
- Check loading and error states.

### Step 6 — Report

Explain:

- What changed.
- Which files were modified.
- Important implementation decisions.
- Validation results.
- Any remaining issues.

Never claim that a check passed unless it was actually executed.

---

## 16. Architecture Change Policy

Do not perform large-scale refactoring or architecture changes as part of an unrelated feature.

Before proposing structural changes:

1. Explain the existing limitation.
2. Explain why the change is necessary.
3. Identify affected modules.
4. Describe possible side effects.
5. Propose the smallest reasonable solution.

Wait for approval before destructive or large-scale changes.

---

## 17. Source of Truth

Use this priority when making architectural decisions:

1. Existing working implementation.
2. Existing project conventions.
3. AGENTS.md.
4. DESIGN_SYSTEM.md for UI-related decisions.
5. ARCHITECTURE.md for structural decisions.

If documentation conflicts with the implementation, inspect the relevant code and report the inconsistency.

Do not silently rewrite the architecture to match documentation.

The goal is to extend Jooya AI without introducing unnecessary complexity or breaking existing functionality.
