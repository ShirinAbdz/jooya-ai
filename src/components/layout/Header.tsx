
"use client";

import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Brand } from "@/components/shared/Brand";
import { LangSwitch } from "./LangSwitch";
import { ThemeToggle } from "./ThemeToggle";
import { createClient } from "@/lib/supabase/client";

type UserRole = "seeker" | "employer";

export function Header() {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const pathname = usePathname();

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

  const isFa = locale === "fa";
  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/jobs", label: t("jobs") },
    { href: "/technologies", label: t("technologies") },
    { href: "/about", label: isFa ? "درباره ما" : "About" },
  ] as const;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/85 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        <Brand />

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch />
          <ThemeToggle />

          {!auth.loading &&
            (auth.isAuthenticated ? (
              auth.role && (
                <Link
                  href={dashboardHref}
                  className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/30 hover:opacity-90"
                >
                  {auth.role === "employer"
                    ? isFa
                      ? "پنل کارفرما"
                      : "Employer panel"
                    : isFa
                      ? "پنل کارجو"
                      : "Seeker panel"}
                </Link>
              )
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-full px-4 py-2 text-sm hover:bg-accent sm:inline-flex"
                >
                  {t("login")}
                </Link>

                <Link
                  href="/signup"
                  className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/30 hover:opacity-90"
                >
                  {t("signup")}
                </Link>
              </>
            ))}
        </div>
      </div>
    </header>
  );
}
