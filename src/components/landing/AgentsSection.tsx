
import { getTranslations } from "next-intl/server";
import {
  FileSearch,
  FilePenLine,
  BriefcaseBusiness,
  MessageCircle,
  FileText,
  Users,
  ClipboardCheck,
  UserCheck,
} from "lucide-react";

const seekerAgents = [
  { key: "resumeAnalyzer", icon: FileSearch },
  { key: "resumeTailor", icon: FilePenLine },
  { key: "jobMatcher", icon: BriefcaseBusiness },
  { key: "applicationCoach", icon: MessageCircle },
];

const employerAgents = [
  { key: "jobWriter", icon: FileText },
  { key: "candidateFinder", icon: Users },
  { key: "resumeScreener", icon: ClipboardCheck },
  { key: "candidateEvaluator", icon: UserCheck },
];

export async function AgentsSection() {
  const t = await getTranslations("Agents");

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            {t("description")}
          </p>
        </div>

        <div className="space-y-12">
          <div>
            <h3 className="mb-6 text-xl font-bold">
              {t("seeker")}
            </h3>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {seekerAgents.map(({ key, icon: Icon }) => (
                <article
                  key={key}
                  className="group hover-lift rounded-2xl border bg-card p-6"
                >
                  <Icon className="mb-5 text-primary transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" size={30} />
                  <h4 className="font-semibold">{t(key)}</h4>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {t(`${key}Desc`)}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-6 text-xl font-bold">
              {t("employer")}
            </h3>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {employerAgents.map(({ key, icon: Icon }) => (
                <article
                  key={key}
                  className="group hover-lift rounded-2xl border bg-card p-6"
                >
                  <Icon className="mb-5 text-primary transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" size={30} />
                  <h4 className="font-semibold">{t(key)}</h4>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {t(`${key}Desc`)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
