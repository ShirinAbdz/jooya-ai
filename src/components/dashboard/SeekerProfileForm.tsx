
"use client";

import { useEffect, useState } from "react";
import { createClient, getSessionUser } from "@/lib/supabase/client";
import {
  seekerProfileSchema,
  type SeekerProfileInput,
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

const initialValues: SeekerProfileInput = {
  fullName: "",
  headline: "",
  bio: "",
  location: "",
  skills: [],
  experienceYears: 0,
  education: "",
  linkedinUrl: "",
  githubUrl: "",
  portfolioUrl: "",
};

export function SeekerProfileForm({ locale }: Props) {
  const isRTL = locale === "fa";
  const [values, setValues] = useState<SeekerProfileInput>(initialValues);
  const [skillInput, setSkillInput] = useState("");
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
        toast.error(isRTL ? "نشست کاربری معتبر نیست." : "Invalid session.");
        setLoading(false);
        return;
      }

      const [profileResult, seekerResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single(),
        supabase
          .from("seeker_profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle(),
      ]);

      if (profileResult.error || seekerResult.error) {
        toast.error(
          isRTL
            ? "دریافت اطلاعات پروفایل ناموفق بود."
            : "Could not load profile.",
        );
        setLoading(false);
        return;
      }

      const profile = profileResult.data;
      const seeker = seekerResult.data;

      setValues({
        fullName: profile.full_name ?? "",
        headline: seeker?.headline ?? "",
        bio: seeker?.bio ?? "",
        location: seeker?.location ?? "",
        skills: seeker?.skills ?? [],
        experienceYears: seeker?.experience_years ?? 0,
        education: seeker?.education ?? "",
        linkedinUrl: seeker?.linkedin_url ?? "",
        githubUrl: seeker?.github_url ?? "",
        portfolioUrl: seeker?.portfolio_url ?? "",
      });

      setLoading(false);
    }

    void loadProfile();
  }, [isRTL]);

  function updateField<K extends keyof SeekerProfileInput>(
    field: K,
    value: SeekerProfileInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function addSkill() {
    const skill = skillInput.trim();

    if (!skill) return;

    if (values.skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      toast.error(isRTL ? "این مهارت قبلاً اضافه شده." : "Skill already added.");
      return;
    }

    if (values.skills.length >= 30) {
      toast.error(isRTL ? "حداکثر ۳۰ مهارت مجاز است." : "Maximum 30 skills.");
      return;
    }

    updateField("skills", [...values.skills, skill]);
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    updateField(
      "skills",
      values.skills.filter((item) => item !== skill),
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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

    const validation = seekerProfileSchema.safeParse(values);

    if (!validation.success) {
      toast.error(
        isRTL
          ? "اطلاعات واردشده معتبر نیست."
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

      const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: data.fullName })
        .eq("id", user.id);

      if (profileError) throw profileError;

      const { error: seekerError } = await supabase
        .from("seeker_profiles")
        .upsert(
          {
            id: user.id,
            headline: data.headline || null,
            bio: data.bio || null,
            location: data.location || null,
            skills: data.skills,
            experience_years: data.experienceYears,
            education: data.education || null,
            linkedin_url: data.linkedinUrl || null,
            github_url: data.githubUrl || null,
            portfolio_url: data.portfolioUrl || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        );

      if (seekerError) throw seekerError;

      toast.success(
        isRTL ? "پروفایل با موفقیت ذخیره شد." : "Profile saved successfully.",
      );
    } catch {
      toast.error(
        isRTL ? "ذخیره پروفایل ناموفق بود." : "Could not save profile.",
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
      name: "headline",
      label: isRTL ? "عنوان حرفه‌ای" : "Professional headline",
      placeholder: isRTL ? "مثلاً توسعه‌دهنده فرانت‌اند" : "e.g. Frontend Developer",
    },
    {
      name: "location",
      label: isRTL ? "محل سکونت" : "Location",
      placeholder: isRTL ? "مثلاً تهران" : "e.g. London",
    },
    {
      name: "education",
      label: isRTL ? "تحصیلات" : "Education",
      placeholder: isRTL ? "آخرین مدرک تحصیلی" : "Your education",
    },
    {
      name: "linkedinUrl",
      label: "LinkedIn URL",
      placeholder: "https://linkedin.com/in/...",
    },
    {
      name: "githubUrl",
      label: "GitHub URL",
      placeholder: "https://github.com/...",
    },
    {
      name: "portfolioUrl",
      label: isRTL ? "لینک نمونه‌کار" : "Portfolio URL",
      placeholder: "https://...",
    },
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <Label htmlFor="fullName">{isRTL ? "نام کامل" : "Full name"}</Label>
        <Input
          id="fullName"
          value={values.fullName}
          onChange={(event) => updateField("fullName", event.target.value)}
          required
          minLength={2}
          maxLength={100}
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
        <Label htmlFor="bio">{isRTL ? "درباره من" : "About me"}</Label>
        <Textarea
          id="bio"
          rows={5}
          value={values.bio}
          onChange={(event) => updateField("bio", event.target.value)}
          placeholder={
            isRTL
              ? "درباره تجربه و توانایی‌هایت بنویس..."
              : "Describe your experience and strengths..."
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="experienceYears">
          {isRTL ? "سابقه کاری (سال)" : "Years of experience"}
        </Label>
        <Input
          id="experienceYears"
          type="number"
          min={0}
          max={60}
          value={values.experienceYears}
          onChange={(event) =>
            updateField("experienceYears", Number(event.target.value))
          }
        />
      </div>

      <div className="space-y-3">
        <Label>{isRTL ? "مهارت‌ها" : "Skills"}</Label>

        <div className="flex gap-2">
          <Input
            value={skillInput}
            onChange={(event) => setSkillInput(event.target.value)}
            placeholder={isRTL ? "مثلاً React" : "e.g. React"}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addSkill();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addSkill}>
            {isRTL ? "افزودن" : "Add"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {values.skills.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => removeSkill(skill)}
              className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary"
              title={isRTL ? "حذف مهارت" : "Remove skill"}
            >
              {skill} ×
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" isLoading={saving}>
          {saving
            ? isRTL
              ? "در حال ذخیره..."
              : "Saving..."
            : isRTL
              ? "ذخیره پروفایل"
              : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
