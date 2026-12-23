import "server-only";

import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type Role = "seeker" | "employer";

export async function authorizeAgent(input: {
  role: Role;
  agent: string;
  limit: number;
  windowMs: number;
}) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 }),
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Agent role check failed:", profileError.message);
    return {
      ok: false as const,
      response: NextResponse.json({ error: "ROLE_CHECK_FAILED" }, { status: 500 }),
    };
  }

  if (profile?.role !== input.role) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "FORBIDDEN" }, { status: 403 }),
    };
  }

  const since = new Date(Date.now() - input.windowMs).toISOString();
  const { count, error: countError } = await supabase
    .from("agent_runs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("agent", input.agent)
    .gte("created_at", since);

  if (countError) {
    console.error("Agent rate-limit check failed:", countError.message);
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "RATE_LIMIT_CHECK_FAILED" },
        { status: 500 },
      ),
    };
  }

  if ((count ?? 0) >= input.limit) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "RATE_LIMIT_EXCEEDED" },
        { status: 429, headers: { "Retry-After": "60" } },
      ),
    };
  }

  return { ok: true as const, supabase, user };
}
