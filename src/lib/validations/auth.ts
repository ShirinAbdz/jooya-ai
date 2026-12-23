
import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8)
  .max(72)
  .refine(
    (value) => /\p{L}/u.test(value) && /\p{N}/u.test(value),
    "PASSWORD_RULES",
  );

export const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: passwordSchema,
  confirmPassword: z.string().min(1),
  role: z.enum(["seeker", "employer"]),
}).superRefine(({ password, confirmPassword }, context) => {
  if (password !== confirmPassword) {
    context.addIssue({
      code: "custom",
      path: ["confirmPassword"],
      message: "PASSWORD_MISMATCH",
    });
  }
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
