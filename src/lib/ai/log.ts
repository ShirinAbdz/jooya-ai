import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type Log = {
  userId: string;
  agent: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  tokens?: number;
  error?: string;
};

function safeErrorMessage(error: unknown): string {
  const message =
    error instanceof Error ? error.message : "Agent execution failed";

  // Avoid storing excessively long error messages or multiline data.
  return message.replace(/[\r\n]+/g, " ").slice(0, 500);
}

// Logging must never break the actual AI feature.
export async function logRun(log: Log): Promise<void> {
  try {
    const supabase = createAdminClient();

    const { error } = await supabase.from("agent_runs").insert({
      user_id: log.userId,
      agent: log.agent,
      status: log.error ? "failed" : "success",
      input: log.input,
      output: log.output ?? null,
      tokens: log.tokens ?? null,
      error: log.error ? safeErrorMessage(log.error) : null,
    });

    if (error) {
      console.error("Failed to save agent run:", error.message);
    }
  } catch (error) {
    console.error(
      "Agent logging unavailable:",
      error instanceof Error ? error.message : "Unknown logging error",
    );
  }
}

export async function trackRun<T>(
  meta: {
    userId: string;
    agent: string;
    input: Record<string, unknown>;
  },
  fn: () => Promise<{
    data: T;
    tokens: number;
    summary: Record<string, unknown>;
  }>,
): Promise<T> {
  try {
    const result = await fn();

    await logRun({
      ...meta,
      output: result.summary,
      tokens: result.tokens,
    });

    return result.data;
  } catch (error) {
    await logRun({
      ...meta,
      error: error instanceof Error ? error.message : "Agent execution failed",
    });

    throw error;
  }
}
