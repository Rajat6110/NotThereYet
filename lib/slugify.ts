export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
  return base || "untitled";
}

export function uniqueSlug(input: string, existing: string | null = null): string {
  const candidate = existing && existing.trim() ? slugify(existing) : slugify(input);
  return candidate;
}