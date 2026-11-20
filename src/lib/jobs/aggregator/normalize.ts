import type { ExternalJobInput } from "./types";

function cleanText(value: string | null): string | null {
  if (value === null) return null;

  const cleaned = value.trim().replace(/\s+/g, " ");

  return cleaned || null;
}

function cleanArray(values: string[]): string[] {
  return [
    ...new Set(
      values.map((value) => value.trim().replace(/\s+/g, " ")).filter(Boolean),
    ),
  ];
}

function normalizeUrl(value: string, fieldName: string): string {
  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error();
    }

    return url.toString();
  } catch {
    throw new Error(`Invalid ${fieldName}: ${value}`);
  }
}

function normalizeDate(value: string | null): string | null {
  if (!value) return null;

  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) return null;

  return new Date(timestamp).toISOString();
}

function normalizeSalary(
  min: number | null,
  max: number | null,
): { min: number | null; max: number | null } {
  const normalizedMin =
    min !== null && Number.isFinite(min) && min >= 0 ? min : null;

  const normalizedMax =
    max !== null && Number.isFinite(max) && max >= 0 ? max : null;

  if (
    normalizedMin !== null &&
    normalizedMax !== null &&
    normalizedMin > normalizedMax
  ) {
    return { min: null, max: null };
  }

  return { min: normalizedMin, max: normalizedMax };
}

export function normalizeExternalJob(
  input: ExternalJobInput,
): ExternalJobInput {
  const title = cleanText(input.title);
  const description = cleanText(input.description);
  const sourceName = cleanText(input.source_name);

  if (!title) {
    throw new Error("External job title is required");
  }

  if (!description) {
    throw new Error("External job description is required");
  }

  if (!sourceName) {
    throw new Error("External job source name is required");
  }

  const salary = normalizeSalary(input.salary_min, input.salary_max);

  return {
    ...input,

    title,
    description,

    requirements: cleanArray(input.requirements),
    responsibilities: cleanArray(input.responsibilities),
    skills: cleanArray(input.skills),

    location: cleanText(input.location),
    experience_level: cleanText(input.experience_level),

    salary_min: salary.min,
    salary_max: salary.max,

    source_name: sourceName,
    source_job_id: cleanText(input.source_job_id),
    source_url: normalizeUrl(input.source_url, "source URL"),

    original_published_at: normalizeDate(input.original_published_at),

    company_name: cleanText(input.company_name),
    company_website_url: input.company_website_url
      ? normalizeUrl(input.company_website_url, "company website URL")
      : null,
    company_logo_url: input.company_logo_url
      ? normalizeUrl(input.company_logo_url, "company logo URL")
      : null,
    company_industry: cleanText(input.company_industry),
    company_location: cleanText(input.company_location),
  };
}
