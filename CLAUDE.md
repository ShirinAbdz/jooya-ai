# Jooya (jooya.ai)
Two-sided hiring platform (job seekers + employers) with AI agents.
Stack: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Supabase.

## Rules
- Persian (fa, RTL) and English (en, LTR) are both first-class. Default locale: fa.
- All UI text lives in messages/fa.json and messages/en.json. Never hardcode text.
- Use Tailwind logical classes (ms-, me-, ps-, pe-, text-start) so RTL works.
- Validate every form input and every LLM output with Zod.
- API keys are server-side only. SUPABASE_SECRET_KEY and ANTHROPIC_API_KEY must never reach the browser.
- Row Level Security (RLS) is the real security. Never trust client-side role checks.
- NEVER invent skills or experience in a resume. Only add what the user confirmed.
- Keep code simple and commented. The owner is a frontend developer learning backend: explain what you changed.
- Next.js 16 uses proxy.ts (not middleware.ts).