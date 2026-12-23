
"use client";

import { useEffect, useState } from "react";
import { createClient, getSessionUser } from "@/lib/supabase/client";
import {
  employerProfileSchema,
  type EmployerProfileInput,
} from "@/lib/validations/profile";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRequestLock } from "@/lib/hooks/use-request-lock";

type Props = {
  locale: string;
};

const initialValues: EmployerProfileInput = {
  companyName: "",
  websiteUrl: "",
  industry: "",
  companySize: "",
  location: "",
  description: "",
  logoUrl: "",
};

export function EmployerProfileForm({ locale }: Props) {
  const isRTL = locale === "fa";

  const [values, setValues] =
    useState<EmployerProfileInput>(initialValues);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const requestLock = useRequestLock();

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await getSessionUser(supabase);

      if (userError || !user) {
        toast.error(
          isRTL ? "نشست کاربری معتبر نیست." : "Invalid session.",
        );
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("employer_profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        toast.error(
          isRTL
            ? "دریافت اطلاعات شرکت ناموفق بود."
            : "Could not load company profile.",
        );
        setLoading(false);
        return;
      }

      if (data) {
        setValues({
          companyName: data.company_name ?? "",
          websiteUrl: data.website_url ?? "",
          industry: data.industry ?? "",
          companySize: data.company_size ?? "",
          location: data.location ?? "",
          description: data.description ?? "",
          logoUrl: data.logo_url ?? "",
        });
      }

      setLoading(false);
    }

    void loadProfile();
  }, [isRTL]);

  function updateField<K extends keyof EmployerProfileInput>(
    field: K,
    value: EmployerProfileInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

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

    const validation = employerProfileSchema.safeParse(values);

    if (!validation.success) {
      toast.error(
        isRTL
          ? "لطفاً اطلاعات واردشده را بررسی کن."
          : "Please check the entered information.",
      );
      requestLock.release();
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await getSessionUser(supabase);

      if (userError || !user) {
        throw new Error("Unauthenticated");
      }

      const data = validation.data;

      const { error } = await supabase
        .from("employer_profiles")
        .upsert(
          {
            id: user.id,
            company_name: data.companyName,
            website_url: data.websiteUrl || null,
            industry: data.industry || null,
            company_size: data.companySize || null,
            location: data.location || null,
            description: data.description || null,
            logo_url: data.logoUrl || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        );

      if (error) throw error;

      toast.success(
        isRTL
          ? "اطلاعات شرکت با موفقیت ذخیره شد."
          : "Company profile saved successfully.",
      );
    } catch {
      toast.error(
        isRTL
          ? "ذخیره اطلاعات شرکت ناموفق بود."
          : "Could not save company profile.",
      );
    } finally {
      setSaving(false);
      requestLock.release();
    }
  }

  if (loading) {
    return (
      <p className="py-10 text-center text-muted-foreground">
        {isRTL ? "در حال دریافت اطلاعات..." : "Loading profile..."}
      </p>
    );
  }

  const fields = [
    {
      name: "websiteUrl",
      label: isRTL ? "وب‌سایت شرکت" : "Company website",
      placeholder: "https://example.com",
    },
    {
      name: "industry",
      label: isRTL ? "حوزه فعالیت" : "Industry",
      placeholder: isRTL ? "مثلاً فناوری اطلاعات" : "e.g. Information Technology",
    },
    {
      name: "companySize",
      label: isRTL ? "اندازه شرکت" : "Company size",
      placeholder: isRTL ? "مثلاً ۱ تا ۱۰ نفر" : "e.g. 1–10 employees",
    },
    {
      name: "location",
      label: isRTL ? "موقعیت مکانی" : "Location",
      placeholder: isRTL ? "مثلاً تهران، ایران" : "e.g. London, UK",
    },
    {
      name: "logoUrl",
      label: isRTL ? "آدرس لوگوی شرکت" : "Company logo URL",
      placeholder: "https://example.com/logo.png",
    },
  ] as const;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-3xl space-y-6"
    >
      <div className="space-y-2">
        <Label htmlFor="companyName">
          {isRTL ? "نام شرکت" : "Company name"}
        </Label>
        <Input
          id="companyName"
          value={values.companyName}
          onChange={(event) =>
            updateField("companyName", event.target.value)
          }
          required
          minLength={2}
          maxLength={150}
        />
      </div>

      {fields.map((field) => (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name}>{field.label}</Label>
          <Input
            id={field.name}
            value={values[field.name]}
            placeholder={field.placeholder}
            onChange={(event) =>
              updateField(field.name, event.target.value)
            }
          />
        </div>
      ))}

      <div className="space-y-2">
        <Label htmlFor="description">
          {isRTL ? "درباره شرکت" : "About the company"}
        </Label>
        <Textarea
          id="description"
          rows={6}
          maxLength={2000}
          value={values.description}
          onChange={(event) =>
            updateField("description", event.target.value)
          }
          placeholder={
            isRTL
              ? "درباره شرکت، فعالیت‌ها و فرهنگ کاری آن بنویس..."
              : "Describe your company, activities and work culture..."
          }
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" isLoading={saving}>
          {saving
            ? isRTL
              ? "در حال ذخیره..."
              : "Saving..."
            : isRTL
              ? "ذخیره اطلاعات شرکت"
              : "Save company profile"}
        </Button>
      </div>
    </form>
  );
}
