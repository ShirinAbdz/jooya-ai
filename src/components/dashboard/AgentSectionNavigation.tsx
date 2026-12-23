"use client";

import { Children, useEffect, useState, type ReactNode } from "react";
import {
  Bot,
  ClipboardCheck,
  FileSearch,
  FileText,
  MessageCircle,
  Search,
  UserRoundCheck,
  WandSparkles,
} from "lucide-react";

export type AgentIconKey =
  | "file-search"
  | "wand"
  | "bot"
  | "message"
  | "file"
  | "search"
  | "clipboard"
  | "evaluator";

export type AgentTone =
  | "blue"
  | "violet"
  | "emerald"
  | "amber"
  | "rose"
  | "cyan"
  | "indigo"
  | "orange";

export type AgentSectionItem = {
  id: string;
  title: string;
  icon: AgentIconKey;
  tone: AgentTone;
};

const icons = {
  "file-search": FileSearch,
  wand: WandSparkles,
  bot: Bot,
  message: MessageCircle,
  file: FileText,
  search: Search,
  clipboard: ClipboardCheck,
  evaluator: UserRoundCheck,
} satisfies Record<AgentIconKey, typeof FileSearch>;

const tones: Record<
  AgentTone,
  {
    card: string;
    icon: string;
    accent: string;
    halo: string;
    active: string;
    section: string;
  }
> = {
  blue: {
    card: "border-blue-200/80 bg-card hover:border-blue-400 dark:border-blue-900/80",
    icon: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
    accent: "from-blue-500 via-sky-400 to-cyan-300",
    halo: "from-blue-400/20 to-cyan-300/0",
    active: "ring-blue-500/70 shadow-blue-500/15",
    section: "ring-blue-500/60 shadow-blue-500/10",
  },
  violet: {
    card: "border-violet-200/80 bg-card hover:border-violet-400 dark:border-violet-900/80",
    icon: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    accent: "from-violet-500 via-purple-400 to-fuchsia-300",
    halo: "from-violet-400/20 to-fuchsia-300/0",
    active: "ring-violet-500/70 shadow-violet-500/15",
    section: "ring-violet-500/60 shadow-violet-500/10",
  },
  emerald: {
    card: "border-emerald-200/80 bg-card hover:border-emerald-400 dark:border-emerald-900/80",
    icon: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    accent: "from-emerald-500 via-teal-400 to-lime-300",
    halo: "from-emerald-400/20 to-lime-300/0",
    active: "ring-emerald-500/70 shadow-emerald-500/15",
    section: "ring-emerald-500/60 shadow-emerald-500/10",
  },
  amber: {
    card: "border-amber-200/80 bg-card hover:border-amber-400 dark:border-amber-900/80",
    icon: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    accent: "from-amber-500 via-orange-400 to-yellow-300",
    halo: "from-amber-400/20 to-yellow-300/0",
    active: "ring-amber-500/70 shadow-amber-500/15",
    section: "ring-amber-500/60 shadow-amber-500/10",
  },
  rose: {
    card: "border-rose-200/80 bg-card hover:border-rose-400 dark:border-rose-900/80",
    icon: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    accent: "from-rose-500 via-pink-400 to-red-300",
    halo: "from-rose-400/20 to-red-300/0",
    active: "ring-rose-500/70 shadow-rose-500/15",
    section: "ring-rose-500/60 shadow-rose-500/10",
  },
  cyan: {
    card: "border-cyan-200/80 bg-card hover:border-cyan-400 dark:border-cyan-900/80",
    icon: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    accent: "from-cyan-500 via-sky-400 to-blue-300",
    halo: "from-cyan-400/20 to-blue-300/0",
    active: "ring-cyan-500/70 shadow-cyan-500/15",
    section: "ring-cyan-500/60 shadow-cyan-500/10",
  },
  indigo: {
    card: "border-indigo-200/80 bg-card hover:border-indigo-400 dark:border-indigo-900/80",
    icon: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    accent: "from-indigo-500 via-blue-400 to-violet-300",
    halo: "from-indigo-400/20 to-violet-300/0",
    active: "ring-indigo-500/70 shadow-indigo-500/15",
    section: "ring-indigo-500/60 shadow-indigo-500/10",
  },
  orange: {
    card: "border-orange-200/80 bg-card hover:border-orange-400 dark:border-orange-900/80",
    icon: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
    accent: "from-orange-500 via-amber-400 to-rose-300",
    halo: "from-orange-400/20 to-rose-300/0",
    active: "ring-orange-500/70 shadow-orange-500/15",
    section: "ring-orange-500/60 shadow-orange-500/10",
  },
};

export function useActiveAgentSection(items: AgentSectionItem[]) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const sectionIds = items.map((item) => item.id).join(",");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio);

        if (visibleSections[0]) {
          setActiveId(visibleSections[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -62% 0px",
        threshold: [0, 0.1, 0.3, 0.6],
      },
    );

    sectionIds
      .split(",")
      .filter(Boolean)
      .forEach((id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      });

    return () => observer.disconnect();
  }, [sectionIds]);

  return activeId;
}

export function getAgentSectionClass(
  item: AgentSectionItem,
  activeId: string,
) {
  const tone = tones[item.tone];
  const isActive = item.id === activeId;

  return `scroll-mt-28 rounded-2xl transition-all duration-500 motion-reduce:transition-none ${
    isActive
      ? `bg-card shadow-xl ring-2 ring-offset-4 ring-offset-background ${tone.section}`
      : "ring-1 ring-transparent"
  }`;
}

export function AgentSectionNavigation({
  items,
  activeId,
  title,
  description,
}: {
  items: AgentSectionItem[];
  activeId: string;
  title: string;
  description: string;
}) {
  return (
    <nav aria-label={title} className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {items.map((item) => {
          const Icon = icons[item.icon];
          const tone = tones[item.tone];
          const isActive = item.id === activeId;

          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                const section = document.getElementById(item.id);
                if (!section) return;

                window.history.replaceState(null, "", `#${item.id}`);
                section.scrollIntoView({
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "auto"
                    : "smooth",
                  block: "start",
                });
              }}
              className={`group relative isolate flex min-h-28 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border p-4 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none sm:min-h-32 sm:gap-3.5 ${
                tone.card
              } ${
                isActive
                  ? `ring-2 ring-offset-2 ring-offset-background ${tone.active}`
                  : ""
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${tone.accent}`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -end-10 -top-12 size-28 rounded-full bg-gradient-to-br ${tone.halo} opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-70 motion-reduce:transition-none`}
              />
              <span
                className={`relative z-10 flex size-12 items-center justify-center rounded-2xl shadow-sm ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 motion-reduce:transition-none sm:size-14 ${tone.icon}`}
              >
                <Icon aria-hidden="true" size={24} />
              </span>
              <span className="relative z-10 text-sm font-semibold leading-5 text-foreground sm:text-base">
                {item.title}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

export function AgentSectionGroup({
  items,
  title,
  description,
  children,
}: {
  items: AgentSectionItem[];
  title: string;
  description: string;
  children: ReactNode;
}) {
  const activeId = useActiveAgentSection(items);
  const sections = Children.toArray(children);

  return (
    <>
      <AgentSectionNavigation
        items={items}
        activeId={activeId}
        title={title}
        description={description}
      />
      <div className="space-y-7">
        {items.map((item, index) => (
          <section
            key={item.id}
            id={item.id}
            className={getAgentSectionClass(item, activeId)}
          >
            {sections[index]}
          </section>
        ))}
      </div>
    </>
  );
}
