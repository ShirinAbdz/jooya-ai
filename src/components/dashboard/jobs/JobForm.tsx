"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { createClient, getSessionUser } from "@/lib/supabase/client";
import { useRequestLock } from "@/lib/hooks/use-request-lock";
import { jobSchema, type JobFormInput } from "@/lib/validations/job";
import { RIALS_PER_MILLION_TOMAN } from "@/lib/format-salary";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type JobRecord = {
  id: string;
  title: string;
  description: string;
  requirements: string[] | null;
  responsibilities: string[] | null;
  skills: string[] | null;
  location: string | null;
  workplace_type: JobFormInput["workplaceType"] | null;
  employment_type: JobFormInput["employmentType"] | null;
  experience_level: JobFormInput["experienceLevel"] | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: JobFormInput["salaryCurrency"] | null;
  salary_period: JobFormInput["salaryPeriod"] | null;
};

type Props = {
  locale: string;
  initialData?: JobRecord;
};

const emptyValues: JobFormInput = {
  title: "",
  description: "",
  requirements: "",
  responsibilities: "",
  skills: "",
  location: "",
  workplaceType: "",
  employmentType: "",
  experienceLevel: "",
  salaryMin: "",
  salaryMax: "",
  salaryCurrency: "IRR",
  salaryPeriod: "monthly",
};

function toLines(value: string[] | null | undefined) {
  return value?.join("\n") ?? "";
}

function toArray(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function JobForm({ locale, initialData }: Props) {
  const isRTL = locale === "fa";
  const t = useTranslations("JobForm");
  const router = useRouter();
  const initialSalaryCurrency = initialData
    ? initialData.salary_currency ??
      (initialData.salary_min != null || initialData.salary_max != null
        ? "USD"
        : "IRR")
    : "IRR";
  const salaryInputFactor =
    initialSalaryCurrency === "IRR" ? RIALS_PER_MILLION_TOMAN : 1;

  const [savingStatus, setSavingStatus] = useState<
    "draft" | "published" | null
  >(null);
  const requestLock = useRequestLock();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<JobFormInput>({
    resolver: zodResolver(jobSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          description: initialData.description,
          requirements: toLines(initialData.requirements),
          responsibilities: toLines(initialData.responsibilities),
          skills: toLines(initialData.skills),
          location: initialData.location ?? "",
          workplaceType: initialData.workplace_type ?? "",
          employmentType: initialData.employment_type ?? "",
          experienceLevel: initialData.experience_level ?? "",
          salaryMin:
            initialData.salary_min != null
              ? String(initialData.salary_min / salaryInputFactor)
              : "",
          salaryMax:
            initialData.salary_max != null
              ? String(initialData.salary_max / salaryInputFactor)
              : "",
          salaryCurrency: initialSalaryCurrency,
          salaryPeriod: initialData.salary_period ?? "monthly",
        }
      : emptyValues,
  });

  const saveJob = async (
    values: JobFormInput,
    status: "draft" | "published",
  ) => {
    if (
      !requestLock.acquire(() =>
        toast.info(
          isRTL
            ? "لطفاً صبر کنید تا درخواست فعلی تمام شود."
            : "Please wait for the current request to finish.",
        ),
      )
    ) {
      return;
    }

    setSavingStatus(status);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await getSessionUser(supabase);

      if (authError || !user) {
        toast.error(
          isRTL ? "لطفاً دوباره وارد حساب شوید." : "Please sign in again.",
        );
        return;
      }

      const { data: employerProfile, error: employerError } = await supabase
        .from("employer_profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (employerError || !employerProfile) {
        toast.error(
          isRTL
            ? "ابتدا پروفایل شرکت خود را تکمیل کنید."
            : "Please complete your company profile first.",
        );
        return;
      }

      const payload = {
        employer_id: user.id,
        title: values.title,
        description: values.description,
        requirements: toArray(values.requirements),
        responsibilities: toArray(values.responsibilities),
        skills: toArray(values.skills),
        location: values.location || null,
        workplace_type: values.workplaceType || null,
        employment_type: values.employmentType || null,
        experience_level: values.experienceLevel || null,
        salary_min:
          values.salaryMin === ""
            ? null
            : Math.round(Number(values.salaryMin) * salaryInputFactor),
        salary_max:
          values.salaryMax === ""
            ? null
            : Math.round(Number(values.salaryMax) * salaryInputFactor),
        salary_currency: values.salaryCurrency || "IRR",
        salary_period: values.salaryPeriod || "monthly",
        status,
        published_at: status === "published" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      };

      let error;

      if (initialData) {
        const result = await supabase
          .from("jobs")
          .update(payload)
          .eq("id", initialData.id)
          .eq("employer_id", user.id);

        error = result.error;
      } else {
        const result = await supabase.from("jobs").insert(payload);
        error = result.error;
      }

      if (error) {
        throw error;
      }

      toast.success(
        status === "published"
          ? isRTL
            ? "آگهی با موفقیت منتشر شد."
            : "Job published successfully."
          : isRTL
            ? "پیش‌نویس با موفقیت ذخیره شد."
            : "Draft saved successfully.",
      );

      router.push(`/${locale}/dashboard/employer/jobs`);
      router.refresh();
    } catch (error) {
      console.error("Job save error:", error);

      toast.error(
        isRTL
          ? "ذخیره آگهی انجام نشد. دوباره تلاش کنید."
          : "Could not save the job. Please try again.",
      );
    } finally {
      setSavingStatus(null);
      requestLock.release();
    }
  };

  const fieldClass = "space-y-2";

  const selectClass =
    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

  const errorText = (message?: string) =>
    message ? <p className="text-xs text-destructive">{message}</p> : null;

  return (
    <form
      dir={isRTL ? "rtl" : "ltr"}
      onSubmit={(event) => event.preventDefault()}
      className="space-y-8"
    >
      <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">
            {isRTL ? "اطلاعات اصلی آگهی" : "Basic Information"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isRTL
              ? "عنوان و توضیحات موقعیت شغلی را وارد کنید."
              : "Enter the job title and description."}
          </p>
        </div>

        <div className={fieldClass}>
          <Label htmlFor="title">{isRTL ? "عنوان شغلی" : "Job Title"} *</Label>
          <Input
            id="title"
            {...register("title")}
            placeholder={
              isRTL ? "مثلاً توسعه‌دهنده React" : "e.g. React Developer"
            }
            aria-invalid={!!errors.title}
          />
          {errorText(errors.title?.message)}
        </div>

        <div className={fieldClass}>
          <Label htmlFor="description">
            {isRTL ? "توضیحات شغل" : "Job Description"} *
          </Label>
          <Textarea
            id="description"
            rows={7}
            {...register("description")}
            placeholder={
              isRTL
                ? "درباره موقعیت شغلی و انتظارات خود توضیح دهید..."
                : "Describe the role and what you are looking for..."
            }
            aria-invalid={!!errors.description}
          />
          {errorText(errors.description?.message)}
        </div>
      </section>

      <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">
            {isRTL ? "شرایط و مهارت‌ها" : "Requirements & Skills"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isRTL
              ? "هر مورد را در یک خط جداگانه وارد کنید."
              : "Enter each item on a separate line."}
          </p>
        </div>

        <div className={fieldClass}>
          <Label htmlFor="requirements">
            {isRTL ? "شرایط احراز" : "Requirements"}
          </Label>
          <Textarea
            id="requirements"
            rows={4}
            {...register("requirements")}
            placeholder={
              isRTL
                ? "حداقل دو سال تجربه\nآشنایی با TypeScript"
                : "At least 2 years of experience\nKnowledge of TypeScript"
            }
          />
        </div>

        <div className={fieldClass}>
          <Label htmlFor="responsibilities">
            {isRTL ? "مسئولیت‌ها" : "Responsibilities"}
          </Label>
          <Textarea
            id="responsibilities"
            rows={4}
            {...register("responsibilities")}
            placeholder={
              isRTL
                ? "توسعه رابط کاربری\nهمکاری با تیم محصول"
                : "Develop user interfaces\nCollaborate with the product team"
            }
          />
        </div>

        <div className={fieldClass}>
          <Label htmlFor="skills">
            {isRTL ? "مهارت‌های موردنیاز" : "Required Skills"}
          </Label>
          <Textarea
            id="skills"
            rows={3}
            {...register("skills")}
            placeholder={"React\nNext.js\nTypeScript"}
          />
        </div>
      </section>

      <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">
          {isRTL ? "جزئیات موقعیت شغلی" : "Job Details"}
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className={fieldClass}>
            <Label htmlFor="location">
              {isRTL ? "موقعیت مکانی" : "Location"}
            </Label>
            <Input
              id="location"
              {...register("location")}
              placeholder={isRTL ? "مثلاً تهران" : "e.g. Tehran"}
            />
          </div>

          <div className={fieldClass}>
            <Label htmlFor="workplaceType">
              {isRTL ? "محل انجام کار" : "Workplace Type"}
            </Label>
            <select
              id="workplaceType"
              {...register("workplaceType")}
              className={selectClass}
            >
              <option value="">{isRTL ? "انتخاب کنید" : "Select"}</option>
              <option value="remote">{isRTL ? "دورکاری" : "Remote"}</option>
              <option value="hybrid">{isRTL ? "هیبرید" : "Hybrid"}</option>
              <option value="onsite">{isRTL ? "حضوری" : "On-site"}</option>
            </select>
          </div>

          <div className={fieldClass}>
            <Label htmlFor="employmentType">
              {isRTL ? "نوع همکاری" : "Employment Type"}
            </Label>
            <select
              id="employmentType"
              {...register("employmentType")}
              className={selectClass}
            >
              <option value="">{isRTL ? "انتخاب کنید" : "Select"}</option>
              <option value="full_time">
                {isRTL ? "تمام‌وقت" : "Full-time"}
              </option>
              <option value="part_time">
                {isRTL ? "پاره‌وقت" : "Part-time"}
              </option>
              <option value="contract">
                {isRTL ? "قراردادی" : "Contract"}
              </option>
              <option value="internship">
                {isRTL ? "کارآموزی" : "Internship"}
              </option>
            </select>
          </div>

          <div className={fieldClass}>
            <Label htmlFor="experienceLevel">
              {isRTL ? "سطح تجربه" : "Experience Level"}
            </Label>
            <select
              id="experienceLevel"
              {...register("experienceLevel")}
              className={selectClass}
            >
              <option value="">{isRTL ? "انتخاب کنید" : "Select"}</option>
              <option value="entry">
                {isRTL ? "بدون سابقه" : "Entry-level"}
              </option>
              <option value="junior">Junior</option>
              <option value="mid">Mid-level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>
        </div>
      </section>

      <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">
            {isRTL ? "حقوق و مزایا" : "Salary"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isRTL
              ? "وارد کردن اطلاعات حقوق اختیاری است."
              : "Salary information is optional."}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className={fieldClass}>
            <Label htmlFor="salaryMin">
              {isRTL ? "حداقل حقوق" : "Minimum Salary"}
            </Label>
            <div className="relative">
              <Input
                id="salaryMin"
                type="number"
                min="0"
                step="0.01"
                dir="ltr"
                className="pe-36"
                {...register("salaryMin")}
                aria-invalid={!!errors.salaryMin}
              />
              <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-muted-foreground">
                {initialSalaryCurrency === "IRR"
                  ? t("millionToman")
                  : initialSalaryCurrency}
              </span>
            </div>
            {errorText(errors.salaryMin?.message)}
          </div>

          <div className={fieldClass}>
            <Label htmlFor="salaryMax">
              {isRTL ? "حداکثر حقوق" : "Maximum Salary"}
            </Label>
            <div className="relative">
              <Input
                id="salaryMax"
                type="number"
                min="0"
                step="0.01"
                dir="ltr"
                className="pe-36"
                {...register("salaryMax")}
                aria-invalid={!!errors.salaryMax}
              />
              <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-muted-foreground">
                {initialSalaryCurrency === "IRR"
                  ? t("millionToman")
                  : initialSalaryCurrency}
              </span>
            </div>
            {errorText(errors.salaryMax?.message)}
          </div>

          <div className={fieldClass}>
            <Label htmlFor="salaryPeriod">
              {isRTL ? "دوره پرداخت" : "Salary Period"}
            </Label>
            <select
              id="salaryPeriod"
              {...register("salaryPeriod")}
              className={selectClass}
            >
              <option value="">{isRTL ? "انتخاب کنید" : "Select"}</option>
              <option value="hourly">{isRTL ? "ساعتی" : "Hourly"}</option>
              <option value="monthly">{isRTL ? "ماهانه" : "Monthly"}</option>
              <option value="yearly">{isRTL ? "سالانه" : "Yearly"}</option>
            </select>
          </div>
        </div>

        {errorText(errors.salaryMax?.message)}
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          isLoading={savingStatus === "draft"}
          disabled={isSubmitting || savingStatus !== null}
          onClick={handleSubmit((values) => saveJob(values, "draft"))}
        >
          {savingStatus === "draft"
            ? isRTL
              ? "در حال ذخیره..."
              : "Saving..."
            : isRTL
              ? "ذخیره پیش‌نویس"
              : "Save Draft"}
        </Button>

        <Button
          type="button"
          isLoading={savingStatus === "published"}
          disabled={isSubmitting || savingStatus !== null}
          onClick={handleSubmit((values) => saveJob(values, "published"))}
        >
          {savingStatus === "published"
            ? isRTL
              ? "در حال انتشار..."
              : "Publishing..."
            : isRTL
              ? "انتشار آگهی"
              : "Publish Job"}
        </Button>
      </div>
    </form>
  );
}
