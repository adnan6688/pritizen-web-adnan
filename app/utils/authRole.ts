export function normalizeUserRole(role: unknown): string | null {
  return typeof role === "string" ? role.toLowerCase().replace(/[-_\s]/g, "") : null;
}

export function isAdminRole(role: unknown): boolean {
  const normalizedRole = normalizeUserRole(role);
  return normalizedRole === "admin" || normalizedRole === "subadmin";
}
