"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { technologies } from "@/lib/sample/data";

const cats = [
  { key: "all", fa: "همه", en: "All" },
  { key: "frontend", fa: "فرانت‌اند", en: "Frontend" },
  { key: "backend", fa: "بک‌اند", en: "Backend" },
  { key: "devops", fa: "دواپس", en: "DevOps" },
  { key: "design", fa: "طراحی", en: "Design" },
] as const;

export function TechGrid({ locale }: { locale: string }) {
  const isFa = locale === "fa";
  const [cat, setCat] = useState<string>("all");
  const list = technologies.filter((t) => cat === "all" || t.cat === cat);

  return (
    <>
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {cats.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCat(c.key)}
            className={`rounded-full border px-5 py-2 text-sm transition-colors ${
              cat === c.key
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:bg-accent"
            }`}
          >
            {isFa ? c.fa : c.en}
          </button>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((tech) => (
          <Link
            key={tech.name}
            href="/jobs"
            className="group flex flex-col items-center gap-3 rounded-2xl border bg-card p-6 shadow-sm shadow-primary/5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span
              className="flex size-14 items-center justify-center rounded-2xl text-xl font-bold text-white"
              style={{ backgroundColor: tech.color }}
              aria-hidden
            >
              {tech.name.slice(0, 2)}
            </span>
            <span className="font-medium group-hover:text-primary" dir="ltr">
              {tech.name}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
