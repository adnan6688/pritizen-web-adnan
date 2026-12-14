
export type AdminSection = "overview" | "products" | "comboPacks" | "categories" | "orders" | "customers" | "users" | "reviews" | "combopackslist";

const adminSections: ReadonlySet<string> = new Set([
  "overview",
  "products",
  "categories",
  "orders",
  "customers",
  "users",
  "reviews",
]);

export function isAdminSection(value: string | undefined): value is AdminSection {
  return value !== undefined && adminSections.has(value);
}
