// Formatting at the edge (DESIGN_SYSTEM.md): money is integer cents + currency;
// dates are UTC instants interpreted in the edition's IANA timezone. All via Intl.

export function formatMoney(cents: number | null, currency: string, locale = "en-GB"): string {
  if (cents == null) return "—";
  const whole = cents % 100 === 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(cents / 100);
}

/** "6 Dec 2026" in the edition timezone. */
export function formatFullDate(iso: string, timeZone: string, locale = "en-GB"): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

/** "6 Dec" in the edition timezone — the compact card fact. */
export function formatShortDate(iso: string, timeZone: string, locale = "en-GB"): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}
