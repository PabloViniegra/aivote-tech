import { z } from "zod";
import { type Locale, messages } from "./i18n.ts";

export const PASSWORD_RULES = [
  {
    id: "length",
    label: "passwordLength",
    test: (v: string) => v.length >= 8,
  },
  {
    id: "letter",
    label: "passwordLetter",
    test: (v: string) => /\p{L}/u.test(v),
  },
  { id: "number", label: "passwordNumber", test: (v: string) => /\d/.test(v) },
] as const;

function buildAuthSchemas(locale: Locale) {
  const t = messages(locale);

  const email = z
    .string()
    .trim()
    .min(1, t.enterEmail)
    .pipe(z.email(t.invalidEmail));

  const signIn = z.object({
    email,
    password: z.string().min(1, t.enterPassword),
  });

  const signUp = z
    .object({
      name: z.string().trim().min(2, t.enterName).max(60, t.nameLimit),
      email,
      password: z
        .string()
        .refine((v) => PASSWORD_RULES.every((r) => r.test(v)), t.passwordRules),
      confirm: z.string().min(1, t.repeatPassword),
    })
    .refine((v) => v.password === v.confirm, {
      path: ["confirm"],
      message: t.passwordMismatch,
    });

  return { signIn, signUp };
}

export const authSchemas = {
  en: buildAuthSchemas("en"),
  es: buildAuthSchemas("es"),
};

export const { signIn: signInSchema, signUp: signUpSchema } = authSchemas.en;

export type SignInValues = z.infer<typeof signInSchema>;

export type SignUpValues = z.infer<typeof signUpSchema>;
