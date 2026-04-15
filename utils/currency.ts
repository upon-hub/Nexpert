/**
 * Format a numeric price for display with a leading $ symbol.
 * Use this helper for all user-facing prices (e.g. $9, $9.99).
 */
export function formatPrice(amount: number, _currency?: string): string {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return '$0';
  }
  const formatted =
    Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `$${formatted}`;
}
