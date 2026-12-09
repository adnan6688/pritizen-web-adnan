
/**
 * Generate a unique Product SKU.
 *
 * Example: PRT-20261209-A8F3K2
 */
export function generateProductSku(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const randomCode = crypto.randomUUID()
    .replace(/-/g, "")
    .slice(0, 6)
    .toUpperCase();

  return `PRT-${year}${month}${day}-${randomCode}`;
}
