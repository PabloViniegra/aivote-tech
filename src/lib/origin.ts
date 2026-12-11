import "server-only";
import { headers } from "next/headers";
import { SITE_URL } from "@/lib/site";

export async function requestOrigin() {
  // Forwarded host headers are client-controlled; production links and QR codes use the canonical origin.
  if (process.env.NODE_ENV === "production") return SITE_URL;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  const fallback = host.startsWith("localhost") ? "http" : "https";

  return `${h.get("x-forwarded-proto") ?? fallback}://${host}`;
}

export function pollShareUrl(origin: string, pollId: string) {
  return `${origin}/p/${pollId}`;
}
