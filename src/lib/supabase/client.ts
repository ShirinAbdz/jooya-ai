import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

// Reads the session stored in the browser (no network call unless it has expired).
// Only for getting the user id before a query: RLS still enforces access.
export async function getSessionUser(supabase: ReturnType<typeof createClient>) {
  const { data, error } = await supabase.auth.getSession();

  return { data: { user: data.session?.user ?? null }, error };
}
