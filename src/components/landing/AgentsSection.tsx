"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import {
  BriefcaseBusiness,
  ClipboardCheck,
  FilePenLine,
  FileSearch,
  FileText,
  MessageCircle,
  UserCheck,
  Users,
} from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { PhonePreview, type PreviewKind } from "./PhonePreview";

const groups = [
  {
    id: "seeker",
    color: "var(--brand-to)",
    items: [
      { key: "resumeAnalyzer", icon: FileSearch, preview: "score" },
      { key: "resumeTailor", icon: FilePenLine, preview: "document" },
      { key: "jobMatcher", icon: BriefcaseBusiness, preview: "list" },
      { key: "applicationCoach", icon: MessageCircle, preview: "chat" },
    ],
  },
  {
    id: "employer",
    color: "var(--brand-from)",
    items: [
      { key: "jobWriter", icon: FileText, preview: "document" },
      { key: "candidateFinder", icon: Users, preview: "list" },
      { key: "resumeScreener", icon: ClipboardCheck, preview: "chat" },
      { key: "candidateEvaluator", icon: UserCheck, preview: "score" },
    ],
  },
] as const;

function Showcase({ group }: { group: (typeof groups)[number] }) {
  const t = useTranslations("Agents");
  const isFa = useLocale() === "fa";
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const current = group.items[active];

  // The timer only runs while the section is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.3 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="rounded-3xl border bg-card/60 p-5 sm:p-10"
      style={{ "--tone": group.color } as React.CSSProperties}
    >
      <h3 className="mb-8 text-center text-2xl font-bold">{t(group.id)}</h3>

      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div className="showcase-items space-y-4">
          {group.items.map(({ key, icon: Icon }, i) => (
            <button
              key={key}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`showcase-item relative flex w-full items-start gap-4 overflow-hidden rounded-2xl border bg-card p-5 text-start ${
                i === active ? "border-(--tone)" : ""
              }`}
            >
              {i === active && (
                <span
                  aria-hidden
                  className="showcase-progress absolute inset-0"
                  style={{ animationPlayState: visible ? "running" : "paused" }}
                  onAnimationEnd={() => setActive((i + 1) % group.items.length)}
                />
              )}
              <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-(--tone) text-white">
                <Icon className="size-5" />
              </span>
              <span className="relative">
                <span className="block font-bold">{t(key)}</span>
                <span className="mt-2 block text-sm leading-7 text-muted-foreground">
                  {t(`${key}Desc`)}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="order-first lg:order-none">
          <PhonePreview
            key={current.key}
            kind={current.preview as PreviewKind}
            title={t(current.key)}
          />
        </div>
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          href={
            group.id === "seeker"
              ? "/dashboard/seeker/agents"
              : "/dashboard/employer/agents"
          }
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
        >
          {t("openWorkspace")}
          {isFa ? (
            <ArrowUpLeft className="size-4" />
          ) : (
            <ArrowUpRight className="size-4" />
          )}
        </Link>
      </div>
    </div>
  );
}

export function AgentsSection() {
  const t = useTranslations("Agents");
  const isFa = useLocale() === "fa";

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <SectionHeading pill={isFa ? "قابلیت‌ها" : "Features"} title={t("title")} />
        <div className="space-y-10">
          {groups.map((group) => (
            <Showcase key={group.id} group={group} />
          ))}
        </div>
      </div>
    </section>
  );
}
