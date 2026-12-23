/** Formats cents as dollars. Infinity stays visible on purpose: one planted bug divides by zero. */
export function money(cents: number): string {
  if (!Number.isFinite(cents)) return "$Infinity";
  const sign = cents < 0 ? "−" : "";
  return `${sign}$${(Math.abs(cents) / 100).toFixed(2)}`;
}

export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}
