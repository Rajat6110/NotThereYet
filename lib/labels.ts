import type { DestinationStatus, LearningCategory } from "@prisma/client";

/** How a place's status reads on the public site. */
export const STATUS_LABEL: Record<DestinationStatus, string> = {
  BEEN: "Been",
  BOOKED: "Booked",
  PLANNING: "Planning",
  SOMEDAY: "Someday",
  DREAMING: "Dreaming of it",
};

export const CATEGORY_LABEL: Record<LearningCategory, string> = {
  ABOUT_MYSELF: "About myself",
  ABOUT_PEOPLE: "About people",
  ABOUT_PLACES: "About places",
  ABOUT_TRAVEL: "About travel",
  OTHER: "Everything else",
};

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n.toLocaleString()} ${n === 1 ? one : many}`;
}
