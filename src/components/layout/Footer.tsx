
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function Footer() {
  const t = await getTranslations("Footer");

  return (
    <footer className="mt-auto border-t bg-muted/30">
      <div className="container mx-auto px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <Link href="/" className="text-xl font-bold">
              Jooya<span className="text-primary">.</span>
            </Link>

            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              {t("description")}
            </p>
          </div>

          <div>
            <h2 className="mb-4 font-semibold">
              {t("quickLinks")}
            </h2>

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
        </div>

        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Jooya AI. {t("copyright")}
        </div>
      </div>
    </footer>
  );
}
