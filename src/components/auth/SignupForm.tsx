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

export function SignupForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const locale = useLocale();

  const {
    register,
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
        <Input id="fullName" {...register("fullName")} />
        {errors.fullName && (
          <p className="text-sm text-destructive">حداقل ۲ کاراکتر وارد کن.</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">ایمیل</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email && (
          <p className="text-sm text-destructive">ایمیل معتبر وارد کن.</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">رمز عبور</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password && (
          <p className="text-sm text-destructive">
            رمز عبور باید حداقل ۸ کاراکتر باشد.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">نوع حساب</Label>
        <select
          id="role"
          {...register("role")}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="seeker">کارجو</option>
          <option value="employer">کارفرما</option>
        </select>
      </div>

      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "در حال ثبت‌نام..." : "ایجاد حساب"}
      </Button>
    </form>
  );
}
