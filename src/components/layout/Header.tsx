
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LangSwitch } from "./LangSwitch";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const t = useTranslations("Navigation");

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold">
          Jooya<span className="text-primary">.</span>
        </Link>

        {/* Navigation */}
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

        {/* Actions */}
        <div className="flex items-center gap-2">
          <LangSwitch />
          <ThemeToggle />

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
        </div>
      </div>
    </header>
  );
}
