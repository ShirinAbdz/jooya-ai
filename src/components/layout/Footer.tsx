import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Brand } from "@/components/shared/Brand";

export async function Footer() {
  const t = await getTranslations("Footer");
  const locale = await getLocale();
  const isFa = locale === "fa";

  return (
    <footer className="mt-auto border-t bg-muted/30">
      <div className="container mx-auto px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <Brand />
            <p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <div>
            <h2 className="mb-4 font-semibold">{t("quickLinks")}</h2>
            <nav className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-primary">
                {t("home")}
              </Link>
              <Link href="/jobs" className="hover:text-primary">
                {t("jobs")}
              </Link>
              <Link href="/technologies" className="hover:text-primary">
                {t("technologies")}
              </Link>
            </nav>
          </div>

          <div>
            <h2 className="mb-4 font-semibold">{isFa ? "جویا" : "Jooya"}</h2>
            <nav className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
              <Link href="/about" className="hover:text-primary">
                {isFa ? "درباره ما" : "About us"}
              </Link>
              <Link href="/privacy" className="hover:text-primary">
                {isFa ? "حریم خصوصی" : "Privacy"}
              </Link>
              <Link href="/companies/technova" className="hover:text-primary">
                {isFa ? "شرکت‌ها" : "Companies"}
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          © 2026 Jooya AI. {t("copyright")}
        </div>
      </div>
    </footer>
  );
}
