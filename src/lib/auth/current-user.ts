import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// cache() runs this once per request, even when the layout and the page both call it.
// getClaims() verifies the JWT locally when the project uses asymmetric signing keys.
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return data?.claims ? { id: data.claims.sub } : null;
});

export const getCurrentRole = cache(async (userId: string) => {
  const supabase = await createClient();

  return supabase.from("profiles").select("role").eq("id", userId).single();
});
