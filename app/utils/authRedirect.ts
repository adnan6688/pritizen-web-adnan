const redirectBase = "https://pritizen.invalid";

export function getSafeReturnPath(path: string | null): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return "/";
  }

  try {
    const destination = new URL(path, redirectBase);
    if (destination.origin !== redirectBase) return "/";
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/";
  }
}
