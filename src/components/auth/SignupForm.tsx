"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "next-intl";
import { BriefcaseBusiness, UserRound } from "lucide-react";

export function SignupForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const locale = useLocale();

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      role: "seeker",
    },
  });

  const role = watch("role");

  async function onSubmit(values: SignupInput) {
    setIsLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/${locale}/auth/callback`,
          data: {
            full_name: values.fullName,
            role: values.role,
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        router.replace(
          values.role === "employer"
            ? "/dashboard/employer"
            : "/dashboard/seeker",
        );
        router.refresh();
        return;
      }

      setMessage("حساب ساخته شد. ایمیلت رو برای تأیید حساب بررسی کن.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "ثبت‌نام با خطا مواجه شد.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="fullName">نام و نام خانوادگی</Label>
        <Input className="h-10 rounded-xl" id="fullName" {...register("fullName")} />
        {errors.fullName && (
          <p className="text-sm text-destructive">حداقل ۲ کاراکتر وارد کن.</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">ایمیل</Label>
        <Input className="h-10 rounded-xl" id="email" type="email" {...register("email")} />
        {errors.email && (
          <p className="text-sm text-destructive">ایمیل معتبر وارد کن.</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">رمز عبور</Label>
        <Input className="h-10 rounded-xl" id="password" type="password" {...register("password")} />
        {errors.password && (
          <p className="text-sm text-destructive">
            رمز عبور باید حداقل ۸ کاراکتر باشد.
          </p>
        )}
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">نوع حساب</legend>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { value: "employer", label: "کارفرما", hint: "جستجوی نیرو", icon: BriefcaseBusiness },
              { value: "seeker", label: "جویاکار", hint: "جستجوی شغل", icon: UserRound },
            ] as const
          ).map(({ value, label, hint, icon: Icon }) => (
            <label
              key={value}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-colors ${
                role === value
                  ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                  : "hover:bg-accent"
              }`}
            >
              <input
                type="radio"
                value={value}
                className="sr-only"
                {...register("role")}
              />
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <span className="font-semibold">{label}</span>
              <span className="text-xs text-muted-foreground">{hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}

      <Button type="submit" className="h-10 w-full rounded-full" disabled={isLoading}>
        {isLoading ? "در حال ثبت‌نام..." : "ایجاد حساب"}
      </Button>
    </form>
  );
}
