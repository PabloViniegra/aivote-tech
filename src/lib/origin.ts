import "server-only";
import { headers } from "next/headers";

export async function requestOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  const fallback = host.startsWith("localhost") ? "http" : "https";

  return `${h.get("x-forwarded-proto") ?? fallback}://${host}`;
}

export function pollShareUrl(origin: string, pollId: string) {
  return `${origin}/p/${pollId}`;
}
