"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const items = [
  {
    q: { fa: "چه اطلاعاتی جمع‌آوری می‌شود؟", en: "What information do we collect?" },
    a: {
      fa: "اطلاعات حساب (نام و ایمیل)، رزومه و مهارت‌هایی که خودتان وارد می‌کنید و داده‌های لازم برای عملکرد سرویس.",
      en: "Account details (name and email), the resume and skills you provide, and data needed to run the service.",
    },
  },
  {
    q: { fa: "چگونه از اطلاعات شما استفاده می‌شود؟", en: "How is your information used?" },
    a: {
      fa: "برای پیشنهاد فرصت‌های شغلی مناسب، تحلیل رزومه با هوش مصنوعی و ارتباط شما با کارفرمایان.",
      en: "To suggest matching jobs, analyze your resume with AI and connect you with employers.",
    },
  },
  {
    q: { fa: "اطلاعات شما چقدر امن است؟", en: "How secure is your data?" },
    a: {
      fa: "اطلاعات با رمزنگاری و کنترل دسترسی نگهداری می‌شود و بدون اجازه شما در اختیار کارفرمایان قرار نمی‌گیرد.",
      en: "Data is protected with encryption and access controls, and is never shared with employers without your consent.",
    },
  },
  {
    q: { fa: "چگونه حساب خود را حذف کنم؟", en: "How do I delete my account?" },
    a: {
      fa: "از بخش تنظیمات پنل کاربری می‌توانید حذف حساب و اطلاعات خود را درخواست دهید.",
      en: "From your dashboard settings you can request deletion of your account and data.",
    },
  },
];

export function PrivacyAccordion({ isFa }: { isFa: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  const k = isFa ? "fa" : "en";

  return (
    <div className="mt-10 space-y-3 text-start">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="rounded-2xl border bg-card shadow-sm shadow-primary/5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-sm font-medium"
            >
              {item.q[k]}
              <ChevronDown
                className={`size-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isOpen && (
              <p className="px-5 pb-5 text-sm leading-7 text-muted-foreground">
                {item.a[k]}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
