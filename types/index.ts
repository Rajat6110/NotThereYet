// Shared domain types and small lookup maps used across the app.
import type { DestinationStatus, LearningCategory } from "@prisma/client";

export type DestinationStatusKey = DestinationStatus;
export type LearningCategoryKey = LearningCategory;

/** Display voice for the Been/Next statuses — plain, not SaaS-y. */
export const DESTINATION_STATUS_LABEL: Record<DestinationStatus, string> = {
  DREAMING: "DREAMING",
  SOMEDAY: "SOMEDAY",
  PLANNING: "PLANNING",
  BOOKED: "BOOKED",
  BEEN: "BEEN",
};

export const LEARNING_CATEGORY_LABEL: Record<LearningCategory, string> = {
  ABOUT_MYSELF: "ABOUT MYSELF",
  ABOUT_PEOPLE: "ABOUT PEOPLE",
  ABOUT_PLACES: "ABOUT PLACES",
  ABOUT_TRAVEL: "ABOUT TRAVEL",
  OTHER: "OTHER",
};

/** Mood tag slugs offered in the studio and the seed. */
export const MOOD_TAGS = [
  { name: "FREE", slug: "free" },
  { name: "QUIET", slug: "quiet" },
  { name: "HAPPY", slug: "happy" },
  { name: "CHAOTIC", slug: "chaotic" },
  { name: "CURIOUS", slug: "curious" },
  { name: "UNEXPECTED", slug: "unexpected" },
  { name: "TIRED", slug: "tired" },
  { name: "LOST", slug: "lost" },
  { name: "WIDE-EYED", slug: "wide-eyed" },
  { name: "AT HOME", slug: "at-home" },
] as const;

export const MOOD_NAMES: string[] = MOOD_TAGS.map((m) => m.name);

/** The kinds of thing the Somewhere drawer can surface. */
export type SomewhereItem =
  | {
      kind: "trip";
      id: string;
      title: string;
      slug: string;
      place: string;
      year: string;
      image?: string;
      line?: string;
    }
  | {
      kind: "photo";
      id: string;
      tripTitle?: string;
      tripSlug?: string;
      image_url: string;
      thumb_url?: string;
      caption?: string;
    }
  | {
      kind: "postcard";
      id: string;
      message: string;
      place?: string;
      date: string;
      image_url?: string;
    }
  | { kind: "memory"; id: string; content: string; tripTitle?: string; tripSlug?: string }
  | { kind: "learning"; id: string; content: string; category: LearningCategory }
  | {
      kind: "place";
      id: string;
      name: string;
      country: string;
      status: DestinationStatus;
      reason?: string;
    };