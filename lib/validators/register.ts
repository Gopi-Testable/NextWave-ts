import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(50, "First name too long"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(50, "Last name too long"),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must be at most 30 characters")
      .regex(/^[a-zA-Z0-9]+$/, "Username must be alphanumeric only"),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(16, "Password must be at most 16 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[^a-zA-Z0-9]/,
        "Password must contain at least one special character",
      ),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }

    const nameParts = [
      ...data.firstName.toLowerCase().split(/\s+/),
      ...data.lastName.toLowerCase().split(/\s+/),
    ].filter((p) => p.length >= 3);

    const emailPrefix = data.email.split("@")[0].toLowerCase();
    const username = data.username.toLowerCase();
    const password = data.password.toLowerCase();

    const forbidden = [...nameParts, emailPrefix, username];

    for (const part of forbidden) {
      if (part.length >= 3 && password.includes(part)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Password must not contain your name, email, or username",
          path: ["password"],
        });
        break;
      }
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;
