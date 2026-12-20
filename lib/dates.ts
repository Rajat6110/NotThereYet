// Date helpers for the archive's editorial voice. Months read like prose —
// "DEC 2025", "JUNE 2026" — never like a spreadsheet.

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Dates are stored at UTC midnight; reading them in the visitor's (or the
// Worker's) local zone could shift a trip by a day. Always read UTC.

export function monthYear(d: Date | string): string {
  const date = new Date(d);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function fullDate(d: Date | string): string {
  const date = new Date(d);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function year(d: Date | string): number {
  return new Date(d).getUTCFullYear();
}

export function dateRange(start: Date | string, end?: Date | string | null): string {
  // Just "DEC 2025" for approximate, "14–24 DEC 2025" for a bounded week.
  const s = new Date(start);
  if (!end) return monthYear(s);
  const e = new Date(end);
  const sameYear = s.getUTCFullYear() === e.getUTCFullYear();
  const sameMonth = sameYear && s.getUTCMonth() === e.getUTCMonth();
  if (sameMonth) return `${s.getUTCDate()}–${e.getUTCDate()} ${MONTHS[s.getUTCMonth()]} ${s.getUTCFullYear()}`;
  if (sameYear) return `${s.getUTCDate()} ${MONTHS[s.getUTCMonth()]} – ${e.getUTCDate()} ${MONTHS[e.getUTCMonth()]} ${e.getUTCFullYear()}`;
  return `${monthYear(s)} – ${monthYear(e)}`;
}

export function daysBetween(start: Date | string, end?: Date | string | null): number {
  const s = new Date(start).getTime();
  const e = end ? new Date(end).getTime() : s;
  return Math.max(1, Math.round((e - s) / 86_400_000) + 1);
}

export function yearOf(d: Date | string): string {
  return String(new Date(d).getUTCFullYear());
}

export function copyrightYear(): string {
  return String(new Date().getFullYear());
}
/** A trip's dates as the owner recorded them: exact, or just the month. */
export function tripDates(t: { start: string; end: string | null; precision: "EXACT" | "MONTH" }): string {
  return t.precision === "MONTH" ? monthYear(t.start) : dateRange(t.start, t.end);
}
