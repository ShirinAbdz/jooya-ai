# Jooya AI - Project Instructions

## 1. Project Overview

Jooya AI is a bilingual AI-powered recruitment platform.
It connects job seekers and employers through job discovery,
resume analysis, and AI-assisted recruitment features.

## 2. Technology Stack

- Active application stack: Next.js App Router, React, TypeScript, Tailwind CSS,
  next-intl, and Supabase.
- AI runtime: Vercel AI SDK with the Groq provider configured in
  `src/lib/ai/model.ts`.
- Installed but not currently used for data fetching: `@tanstack/react-query`
  is declared and `QueryClientProvider` wraps the app, but no query hooks are
  currently used in `src/`.
- Installed but no source imports found: Zustand.
- `@ai-sdk/google` is installed, but no source imports were found; the
  configured AI provider is Groq.
- Redux Toolkit is neither installed nor used; do not treat it as a project
  technology.

Do not assume a library is installed.
Inspect package.json before using any dependency.

## 3. General Coding Rules

- Use TypeScript.
- Prefer reusable and maintainable components.
- Follow the existing project structure and conventions.
- Avoid unnecessary useEffect hooks.
- Avoid duplicated state and business logic.
- Do not introduce new dependencies without approval.
- Do not rewrite existing architecture without a clear reason.

## 4. UI and Components

- Follow the existing design system.
- Reuse existing components before creating new ones.
- Handle loading, error, empty, and success states.
- Consider accessibility and responsive layouts.
- Keep components focused and reusable.

## 5. Internationalization

- Support Persian and English.
- Respect RTL and LTR layouts.
- Use the existing next-intl configuration.
- Do not hardcode user-facing text.
- Avoid CSS assumptions that break RTL layouts.

## 6. AI Integration

- Never expose API keys or secrets in client-side code.
- Keep private AI credentials on the server.
- Validate external AI responses before using them.
- Handle loading, errors, timeouts, and empty responses.
- Do not present mock AI results as real AI-generated results.
- Clearly separate AI integration from UI presentation.

## 7. API and Data

- Inspect existing API integration before adding new endpoints.
- Follow existing authentication and authorization patterns.
- Validate incoming and outgoing data.
- Never assume that sample data represents production data.

## 8. Testing and Validation

- Inspect package.json to identify available scripts.
- Run relevant tests and type checks after changes.
- Do not claim tests passed unless they were actually executed.
- Explain any checks that could not be completed.

## 9. Agent Workflow

- Inspect relevant files before making changes.
- Explain the implementation plan before major changes.
- Ask for approval before destructive operations.
- Do not overwrite existing work.
- Explain modified files and important decisions in Persian.
- When asked to inspect or plan only, do not modify files.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Project Documentation

Before starting any development task, read:

- `DESIGN_SYSTEM.md` for UI, styling, components,
  typography, colors, and responsive rules.

- `ARCHITECTURE.md` for project structure,
  feature organization, API boundaries, and architecture.

Treat these documents as project-level references.

Do not duplicate their contents in other instruction files.

If documentation conflicts with the actual implementation,
inspect the code and report the inconsistency.

<!-- END:nextjs-agent-rules -->
