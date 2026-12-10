import "server-only";
import { notFound } from "next/navigation";
import { locale } from "next/root-params";
import { isLocale } from "@/lib/i18n";

export async function getLocale() {
  const value = await locale();

  if (!isLocale(value)) notFound();

  return value;
}
