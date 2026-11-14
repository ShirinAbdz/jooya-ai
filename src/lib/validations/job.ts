import { z } from "zod";

const optionalNumber = z
  .string()
  .refine(
    (value) => value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0),
    "Please enter a valid non-negative number",
  );

export const jobSchema = z
  .object({
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().min(30).max(10000),

    requirements: z.string(),
    responsibilities: z.string(),
    skills: z.string(),

    location: z.string().trim().max(150),

    workplaceType: z.enum(["", "remote", "hybrid", "onsite"]),
    employmentType: z.enum([
      "",
      "full_time",
      "part_time",
      "contract",
      "internship",
    ]),
    experienceLevel: z.enum(["", "entry", "junior", "mid", "senior", "lead"]),

    salaryMin: optionalNumber,
    salaryMax: optionalNumber,
    salaryCurrency: z.enum(["", "USD", "EUR", "IRR"]),
    salaryPeriod: z.enum(["", "hourly", "monthly", "yearly"]),
  })
  .superRefine((data, ctx) => {
    if (
      data.salaryMin !== "" &&
      data.salaryMax !== "" &&
      Number(data.salaryMin) > Number(data.salaryMax)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["salaryMax"],
        message: "Maximum salary must be greater than or equal to minimum salary",
      });
    }
  });

export type JobFormInput = z.infer<typeof jobSchema>;