import * as z from "zod";

export const signUpSchema = z.object({
  body: z.object({
    name: z
      .string({ error: "Name is required!" })
      .trim()
      .min(2, { error: "Name must be at least 2 characters." })
      .max(16, { error: "Name must be at most 16 characters." }),
    email: z
      .email("Email is required!")
      .trim()
      .min(1, { error: "Email is required!" }),
    password: z
      .string({ error: "Password is required!" })
      .trim()
      .min(6, { error: "Password must be at least 6 characters." })
      .max(16, { error: "Password must be at most 16 characters." }),
  }),
  params: z.object({}),
  query: z.object({}),
});

export type SignUpSchema = z.infer<typeof signUpSchema>;

export const verifyEmailSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    token: z
      .string()
      .trim()
      .length(64, "Verification token must be 64 characters.")
      .regex(/^[a-fA-F0-9]{64}$/, "Invalid verification token."),
  }),
});

export type VerifyEmailSchema = z.infer<typeof verifyEmailSchema>;

export const signInSchema = z.object({
  body: z.object({
    identifier: z.string().trim().min(1, "Email or username is required."),
    password: z
      .string({ error: "Password is required!" })
      .trim()
      .min(6, { error: "Password must be at least 6 characters." })
      .max(16, { error: "Password must be at most 16 characters." }),
  }),
  params: z.object({}),
  query: z.object({}),
});

export type SignInSchema = z.infer<typeof signInSchema>;

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .email("Email is required!")
      .trim()
      .min(1, { error: "Email is required!" }),
  }),
  params: z.object({}),
  query: z.object({}),
});

export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;

export const newPasswordSchema = z.object({
  body: z.object({
    code: z
      .string({ error: "Verify code is required!" })
      .trim()
      .min(1, { error: "Verify code is required!" }),
    newPassword: z
      .string({ error: "New Password is required!" })
      .trim()
      .min(6, { error: "New Password must be at least 6 characters." })
      .max(16, { error: "New Password must be at most 16 characters." }),
  }),
  params: z.object({}),
  query: z.object({}),
});

export type NewPasswordSchema = z.infer<typeof newPasswordSchema>;
