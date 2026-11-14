import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { routing } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function GET(request: NextRequest, { params }: Props) {
  const { locale } = await params;

  const safeLocale = routing.locales.includes(
    locale as (typeof routing.locales)[number],
  )
    ? locale
    : routing.defaultLocale;

  const redirectTo = (path: string) =>
    NextResponse.redirect(new URL(`/${safeLocale}${path}`, request.url));

  const code = request.nextUrl.searchParams.get("code");

  if (!code) {
    return redirectTo("/login?error=auth_callback");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return redirectTo("/login?error=auth_callback");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return redirectTo("/login?error=auth_callback");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return redirectTo("/login?error=profile_not_found");
  }

  const role = profile.role === "employer" ? "employer" : "seeker";

  return redirectTo(`/dashboard/${role}`);
}
