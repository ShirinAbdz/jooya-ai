"use client";

import { usePathname, Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import {
  LayoutDashboard,
  UserRound,
  FileText,
  BriefcaseBusiness,
  Bot,
  Settings,
  Users,
  Building2,
  Menu,
  LogOut,
  Sparkles,
  ScanSearch,
  ClipboardList,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/shared/Brand";
import { LangSwitch } from "@/components/layout/LangSwitch";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type DashboardShellProps = {
  children: React.ReactNode;
};

const navigation = {
  fa: {
    seeker: {
      title: "پنل کارجو",
      items: [
        { label: "داشبورد", href: "/dashboard/seeker", icon: LayoutDashboard },
        {
          label: "پروفایل من",
          href: "/dashboard/seeker/profile",
          icon: UserRound,
        },
        {
          label: "رزومه‌های من",
          href: "/dashboard/seeker/resumes",
          icon: FileText,
        },
        {
          label: "پیشنهادهای شغلی",
          href: "/dashboard/seeker/recommendations",
          icon: Sparkles,
        },
        {
          label: "درخواست‌های من",
          href: "/dashboard/seeker/applications",
          icon: ClipboardList,
        },
        {
          label: "تحلیل رزومه",
          href: "/dashboard/seeker/resume-analysis",
          icon: ScanSearch,
        },
        { label: "فرصت‌های شغلی", href: "/jobs", icon: BriefcaseBusiness },
        {
          label: "ایجنت‌های هوشمند",
          href: "/dashboard/seeker/agents",
          icon: Bot,
        },
        {
          label: "تنظیمات",
          href: "/dashboard/seeker/settings",
          icon: Settings,
        },
      ],
    },
    employer: {
      title: "پنل کارفرما",
      items: [
        {
          label: "داشبورد",
          href: "/dashboard/employer",
          icon: LayoutDashboard,
        },
        {
          label: "پروفایل شرکت",
          href: "/dashboard/employer/profile",
          icon: Building2,
        },
        {
          label: "آگهی‌های شغلی",
          href: "/dashboard/employer/jobs",
          icon: BriefcaseBusiness,
        },
        {
          label: "کاندیداها",
          href: "/dashboard/employer/candidates",
          icon: Users,
        },
        {
          label: "ایجنت‌های هوشمند",
          href: "/dashboard/employer/agents",
          icon: Bot,
        },
        {
          label: "تنظیمات",
          href: "/dashboard/employer/settings",
          icon: Settings,
        },
      ],
    },
  },
  en: {
    seeker: {
      title: "Job Seeker",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard/seeker",
          icon: LayoutDashboard,
        },
        {
          label: "My Profile",
          href: "/dashboard/seeker/profile",
          icon: UserRound,
        },
        {
          label: "My Resumes",
          href: "/dashboard/seeker/resumes",
          icon: FileText,
        },
        {
          label: "Job Suggestions",
          href: "/dashboard/seeker/recommendations",
          icon: Sparkles,
        },
        {
          label: "My Applications",
          href: "/dashboard/seeker/applications",
          icon: ClipboardList,
        },
        {
          label: "Resume Analysis",
          href: "/dashboard/seeker/resume-analysis",
          icon: ScanSearch,
        },
        { label: "Find Jobs", href: "/jobs", icon: BriefcaseBusiness },
        { label: "AI Agents", href: "/dashboard/seeker/agents", icon: Bot },
        {
          label: "Settings",
          href: "/dashboard/seeker/settings",
          icon: Settings,
        },
      ],
    },
    employer: {
      title: "Employer",
      items: [
        {
          label: "Dashboard",
          href: "/dashboard/employer",
          icon: LayoutDashboard,
        },
        {
          label: "Company Profile",
          href: "/dashboard/employer/profile",
          icon: Building2,
        },
        {
          label: "Job Posts",
          href: "/dashboard/employer/jobs",
          icon: BriefcaseBusiness,
        },
        {
          label: "Candidates",
          href: "/dashboard/employer/candidates",
          icon: Users,
        },
        { label: "AI Agents", href: "/dashboard/employer/agents", icon: Bot },
        {
          label: "Settings",
          href: "/dashboard/employer/settings",
          icon: Settings,
        },
      ],
    },
  },
} as const;

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const isRTL = locale === "fa";
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const requestLock = useRequestLock();

  async function handleLogout() {
    if (
      !requestLock.acquire(() =>
        toast.info(
          isRTL
            ? "لطفاً صبر کن تا درخواست فعلی تمام شود."
            : "Please wait for the current request to finish.",
        ),
      )
    ) {
      return;
    }

    setIsLoggingOut(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      toast.success(isRTL ? "با موفقیت خارج شدی." : "You have logged out.");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error(
        isRTL ? "خروج از حساب با خطا مواجه شد." : "Failed to log out.",
      );
    } finally {
      setIsLoggingOut(false);
      requestLock.release();
    }
  }

  const isEmployer = pathname.startsWith("/dashboard/employer");
  const currentRole = isEmployer ? "employer" : "seeker";
  const AvatarIcon = isEmployer ? Building2 : UserRound;

  const currentNavigation = navigation[isRTL ? "fa" : "en"][currentRole];

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b p-6">
        <Brand />

        <p className="mt-2 text-sm text-muted-foreground">
          {currentNavigation.title}
        </p>
      </div>

      <nav className="space-y-1 overflow-y-auto p-4">
        {currentNavigation.items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                isActive
                  ? "bg-primary/10 font-semibold text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <Button
          variant="outline"
          className="w-full justify-start gap-3 border-destructive/40 text-destructive hover:border-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          <LogOut size={18} />
          {isLoggingOut
            ? isRTL
              ? "در حال خروج..."
              : "Logging out..."
            : isRTL
              ? "خروج از حساب"
              : "Log out"}
        </Button>
      </div>
    </div>
  );

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="flex min-h-screen bg-brand-soft bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-e bg-card md:block">
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b bg-card px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Menu */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger
                  render={
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Open menu"
                    >
                      <Menu size={20} />
                    </Button>
                  }
                />

                <SheetContent side={isRTL ? "right" : "left"} className="p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>{currentNavigation.title}</SheetTitle>
                  </SheetHeader>

                  {sidebarContent}
                </SheetContent>
              </Sheet>
            </div>

            <h1 className="font-semibold">{currentNavigation.title}</h1>
          </div>

          <div className="flex items-center gap-3">
            <LangSwitch />
            <ThemeToggle />

            <span className="hidden text-sm text-muted-foreground sm:block">
              {isRTL ? "خوش آمدید" : "Welcome"}
            </span>

            <div
              role="img"
              aria-label={
                isEmployer
                  ? isRTL
                    ? "کارفرما"
                    : "Employer"
                  : isRTL
                    ? "کارجو"
                    : "Job seeker"
              }
              className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary"
            >
              <AvatarIcon aria-hidden="true" size={18} />
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
