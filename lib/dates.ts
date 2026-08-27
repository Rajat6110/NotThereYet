// Date helpers for the archive's editorial voice. Months read like prose —
// "DEC 2025", "JUNE 2026" — never like a spreadsheet.

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

export function monthYear(d: Date | string): string {
  const date = new Date(d);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function fullDate(d: Date | string): string {
  const date = new Date(d);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function year(d: Date | string): number {
  return new Date(d).getFullYear();
}

export function dateRange(start: Date | string, end?: Date | string | null): string {
  // Just "DEC 2025" for approximate, "14–24 DEC 2025" for a bounded week.
  const s = new Date(start);
  if (!end) return monthYear(s);
  const e = new Date(end);
  const sameYear = s.getFullYear() === e.getFullYear();
  const sameMonth = sameYear && s.getMonth() === e.getMonth();
  if (sameMonth) return `${s.getDate()}–${e.getDate()} ${MONTHS[s.getMonth()]} ${s.getFullYear()}`;
  if (sameYear) return `${s.getDate()} ${MONTHS[s.getMonth()]} – ${e.getDate()} ${MONTHS[e.getMonth()]} ${e.getFullYear()}`;
  return `${monthYear(s)} – ${monthYear(e)}`;
}

export function daysBetween(start: Date | string, end?: Date | string | null): number {
  const s = new Date(start).getTime();
  const e = end ? new Date(end).getTime() : s;
  return Math.max(1, Math.round((e - s) / 86_400_000) + 1);
}

export function yearOf(d: Date | string): string {
  return String(new Date(d).getFullYear());
}

export function copyrightYear(): string {
  return String(new Date().getFullYear());
}