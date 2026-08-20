export function buildLoginPath(pathname: string, search = ""): string {
  return `/login?redirect=${encodeURIComponent(`${pathname}${search}`)}`;
}

// Only allow same-origin relative paths back out of a `redirect` param, to
// guard against an open redirect via something like `redirect=//evil.com`.
export function getSafeRedirect(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return null;
  }
  return value;
}
