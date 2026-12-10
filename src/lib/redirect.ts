const BASE = "http://internal.invalid";

const FALLBACK = "/dashboard";

export function safeNext(value: string | null | undefined) {
  if (!value?.startsWith("/")) return FALLBACK;

  try {
    // Parse like the browser will: URL parsing strips tabs/newlines and treats "\" as "/", so raw-string checks miss "/\t/evil.com".
    const url = new URL(value, BASE);

    return url.origin === BASE && !url.pathname.startsWith("//")
      ? url.pathname + url.search + url.hash
      : FALLBACK;
  } catch {
    return FALLBACK;
  }
}
