/**
 * Formats a USD amount for the Spanish UI.
 * Prices in tables use whole dollars; estimates pass 2 so the rows add up to the total.
 */
export function formatUsd(value: number, fractionDigits = 0): string {
  return new Intl.NumberFormat("es", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(value);
}
