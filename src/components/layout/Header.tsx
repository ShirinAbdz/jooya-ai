
"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LangSwitch } from "./LangSwitch";
import { ThemeToggle } from "./ThemeToggle";
import { createClient } from "@/lib/supabase/client";

type UserRole = "seeker" | "employer";

export function Header() {
  const t = useTranslations("Navigation");

  const [auth, setAuth] = useState<{
    loading: boolean;
    isAuthenticated: boolean;
    role: UserRole | null;
  }>({
    loading: true,
    isAuthenticated: false,
    role: null,
  });

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function loadRole(userId: string) {
      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

      if (!active) return;

      setAuth({
        loading: false,
        isAuthenticated: true,
        role: !error &&
          (data?.role === "seeker" || data?.role === "employer")
          ? data.role
          : null,
      });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (!session?.user) {
        setAuth({
          loading: false,
          isAuthenticated: false,
          role: null,
        });
        return;
      }

      setAuth({
        loading: false,
        isAuthenticated: true,
        role: null,
      });

      // Run the profile query after the auth callback finishes.
      Promise.resolve().then(() => loadRole(session.user.id));
    });

    async function initializeAuth() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !user) {
        setAuth({
          loading: false,
          isAuthenticated: false,
          role: null,
        });
        return;
      }

      await loadRole(user.id);
    }

    void initializeAuth();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const dashboardHref =
    auth.role === "employer"
      ? "/dashboard/employer"
      : "/dashboard/seeker";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          Jooya<span className="text-primary">.</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className="text-sm hover:text-primary">
            {t("home")}
          </Link>

          <Link href="/jobs" className="text-sm hover:text-primary">
            {t("jobs")}
          </Link>

          <Link href="/technologies" className="text-sm hover:text-primary">
            {t("technologies")}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch />
          <ThemeToggle />

          {!auth.loading && (
            auth.isAuthenticated ? (
              auth.role && (
                <Link
                  href={dashboardHref}
                  className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground hover:opacity-90"
                >
                  {auth.role === "employer"
                    ? auth.role === "employer" ? "پنل کارفرما" : "Dashboard"
                    : "پنل کارجو"}
                </Link>
              )
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-md px-3 py-2 text-sm hover:bg-accent sm:inline-flex"
                >
                  {t("login")}
                </Link>

                <Link
                  href="/signup"
                  className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground hover:opacity-90"
                >
                  {t("signup")}
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </header>
  );
}
