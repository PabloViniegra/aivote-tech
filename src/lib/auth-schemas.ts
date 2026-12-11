import { z } from "zod/mini";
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

  const email = z.pipe(
    z.string().check(z.trim(), z.minLength(1, t.enterEmail)),
    z.email(t.invalidEmail),
  );

  const signIn = z.object({
    email,
    password: z.string().check(z.minLength(1, t.enterPassword)),
  });

  const signUp = z.object({
    name: z.string().check(z.trim(), z.maxLength(60, t.nameLimit)),
    email,
    password: z
      .string()
      .check(
        z.refine(
          (v) => PASSWORD_RULES.every((r) => r.test(v)),
          t.passwordRules,
        ),
      ),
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
