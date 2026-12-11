"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  type Locale,
  localizedPath,
  loginPath,
  messages,
  parseLocale,
} from "@/lib/i18n";
import { localeSchema, writePreferredLocale } from "@/lib/profile";
import { getSessionUser } from "@/lib/session";

type LanguageSaveState =
  | { ok: true; message: string; locale: Locale }
  | { ok: false; message: string }
  | null;

export async function saveLanguage(
  locale: string,
  formData: FormData,
): Promise<LanguageSaveState> {
  const currentLocale = parseLocale(locale);
  const t = messages(currentLocale);
  const user = await getSessionUser();

  if (!user) redirect(loginPath(currentLocale, "/profile"));

  const preferred = localeSchema.safeParse(formData.get("locale"));

  if (!preferred.success) return { ok: false, message: t.invalidLanguage };

  try {
    await writePreferredLocale(user.uid, preferred.data);
  } catch {
    return { ok: false, message: t.saveFailed };
  }

  revalidatePath("/[locale]/profile", "page");

  if (preferred.data !== currentLocale)
    redirect(`${localizedPath(preferred.data, "/profile")}?saved=1`);

  return { ok: true, message: t.saved, locale: preferred.data };
}

export async function rememberLanguage(locale: string) {
  const preferred = localeSchema.safeParse(locale);
  const user = await getSessionUser();

  if (!preferred.success || !user) return;

  try {
    await writePreferredLocale(user.uid, preferred.data);
  } catch {
    return;
  }

  revalidatePath("/[locale]/profile", "page");
}
