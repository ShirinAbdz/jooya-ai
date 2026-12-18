
# Jooya AI - Project Instructions

## 1. Project Overview

Jooya AI is a bilingual AI-powered recruitment platform.
It connects job seekers and employers through job discovery,
resume analysis, and AI-assisted recruitment features.

## 2. Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- next-intl
- React Query (where already used)
- Redux Toolkit (where already used)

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
