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

/** Formats an ISO date (YYYY-MM-DD) as "16 dic 2026". Returns the input if it is not a valid date. */
export function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" })
    .format(date)
    .replace(".", "");
}

/** Formats a small unit price (per GB, per minute) with 2 or 3 decimals: 0,15 US$ or 0,005 US$. */
export function formatUsdRate(value: number): string {
  return new Intl.NumberFormat("es", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 3
  }).format(value);
}
