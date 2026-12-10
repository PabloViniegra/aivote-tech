import "server-only";
import { z } from "zod";
import { db } from "@/lib/firebase/admin";
import { LOCALES, type Locale } from "@/lib/i18n";

export const localeSchema = z.enum(LOCALES);

export async function readPreferredLocale(uid: string) {
  const snapshot = await db.collection("profiles").doc(uid).get();
  const locale = localeSchema.safeParse(snapshot.get("locale"));

  return locale.data ?? null;
}

export async function writePreferredLocale(uid: string, locale: Locale) {
  await db.collection("profiles").doc(uid).set({ locale }, { merge: true });
}
