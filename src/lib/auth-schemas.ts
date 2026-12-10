import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Enter your email.")
  .pipe(z.email("Enter a valid email address."));

export const PASSWORD_RULES = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (v: string) => v.length >= 8,
  },
  { id: "letter", label: "One letter", test: (v: string) => /\p{L}/u.test(v) },
  { id: "number", label: "One number", test: (v: string) => /\d/.test(v) },
] as const;

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your name.")
      .max(60, "Keep your name under 60 characters."),
    email,
    password: z
      .string()
      .refine(
        (v) => PASSWORD_RULES.every((r) => r.test(v)),
        "Use at least 8 characters with a letter and a number.",
      ),
    confirm: z.string().min(1, "Repeat your password."),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords don't match.",
  });

export type SignInValues = z.infer<typeof signInSchema>;

export type SignUpValues = z.infer<typeof signUpSchema>;
