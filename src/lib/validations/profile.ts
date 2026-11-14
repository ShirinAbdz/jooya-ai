
import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || z.string().url().safeParse(value).success,
    "Please enter a valid URL",
  );

export const seekerProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  headline: z.string().trim().max(150),
  bio: z.string().trim().max(2000),
  location: z.string().trim().max(150),
  skills: z.array(z.string().trim().min(1).max(50)).max(30),
  experienceYears: z.number().int().min(0).max(60),
  education: z.string().trim().max(200),
  linkedinUrl: optionalUrl,
  githubUrl: optionalUrl,
  portfolioUrl: optionalUrl,
});

export type SeekerProfileInput = z.infer<typeof seekerProfileSchema>;
