const ALLOWED_PREFIXES = ["/dashboard", "/portfolio", "/resume", "/settings"];
const FALLBACK = "/dashboard";

/**
 * Accepts only internal app paths. This is used for `next` values on login
 * and OAuth callbacks so a crafted value cannot become an open redirect.
 */
export function safeInternalPath(
  value: unknown,
  fallback = FALLBACK,
): string {
  if (typeof value !== "string" || !value || value.length > 512) return fallback;
  // Control characters are stripped/normalized by the URL parser and can turn
  // "/\t/evil.com" into "//evil.com"; reject them up front.
  if (/[\u0000-\u001f\u007f]/.test(value) || value.includes("\\")) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;

  const path = value.split(/[?#]/, 1)[0];
  if (
    !ALLOWED_PREFIXES.some(
      (prefix) => path === prefix || path.startsWith(`${prefix}/`),
    )
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(value, "http://devfolio.internal");
    if (parsed.origin !== "http://devfolio.internal") return fallback;
  } catch {
    return fallback;
  }
  return value;
}
