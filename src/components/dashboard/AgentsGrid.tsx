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
import { Mascot } from "@/components/shared/Mascot";
import { Surface, IconTile } from "@/components/shared/Surface";

const agents = {
  seeker: [
    { icon: FileSearch, fa: "تحلیل رزومه", en: "Resume analyzer", dfa: "بررسی نقاط قوت و ضعف رزومه و امتیاز ATS", den: "Strengths, gaps and ATS score for your resume" },
    { icon: FilePenLine, fa: "تطبیق رزومه با آگهی", en: "Resume tailor", dfa: "بازنویسی رزومه متناسب با هر آگهی", den: "Rewrite your resume for each job post" },
    { icon: BriefcaseBusiness, fa: "پیشنهاد شغل", en: "Job matcher", dfa: "پیدا کردن شغل‌های هم‌راستا با مهارت‌ها", den: "Find roles that fit your skills" },
    { icon: MessageCircle, fa: "مربی مصاحبه", en: "Application coach", dfa: "آماده‌سازی برای مصاحبه و نامه همراه", den: "Interview prep and cover letters" },
  ],
  employer: [
    { icon: FileText, fa: "نویسنده آگهی", en: "Job writer", dfa: "نوشتن آگهی شغلی حرفه‌ای در چند ثانیه", den: "Write polished job posts in seconds" },
    { icon: Users, fa: "یابنده کاندیدا", en: "Candidate finder", dfa: "پیدا کردن کاندیداهای مناسب موقعیت", den: "Surface candidates that fit the role" },
    { icon: ClipboardCheck, fa: "غربال‌گر رزومه", en: "Resume screener", dfa: "امتیازدهی خودکار به رزومه‌ها", den: "Automatic resume scoring" },
    { icon: UserCheck, fa: "ارزیاب کاندیدا", en: "Candidate evaluator", dfa: "ارزیابی عمیق‌تر کاندیداهای منتخب", den: "Deeper evaluation of shortlisted people" },
  ],
} as const;

export function AgentsGrid({
  role,
  isFa,
}: {
  role: "seeker" | "employer";
  isFa: boolean;
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <Mascot />
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
          {isFa ? "ایجنت‌های هوشمند جویا" : "Jooya AI agents"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isFa
            ? "ایجنت قدرتمند هوش مصنوعی در کنار شما"
            : "A powerful AI assistant at your side"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {agents[role].map(({ icon: Icon, ...a }) => (
          <Surface
            key={a.en}
            className="flex items-start gap-4 transition-shadow hover:shadow-md"
          >
            <IconTile className="size-12">
              <Icon size={22} />
            </IconTile>
            <div>
              <h2 className="font-semibold">{isFa ? a.fa : a.en}</h2>
              <p className="mt-1 text-sm leading-7 text-muted-foreground">
                {isFa ? a.dfa : a.den}
              </p>
            </div>
          </Surface>
        ))}
      </div>
    </div>
  );
}
