/**
 * View models for the public archive. Every page reads these plain,
 * JSON-safe shapes (dates are ISO strings) instead of raw Prisma payloads,
 * so the same UI renders from the database or from the built-in demo
 * archive, and cached values never lose their Date objects.
 */
import type { DestinationStatus, LearningCategory } from "@prisma/client";

export type { DestinationStatus, LearningCategory };

export type Place = {
  id: string;
  name: string;
  country: string;
  region: string | null;
  lat: number;
  lng: number;
};

export type Photo = {
  id: string;
  url: string;
  kind: "photo" | "video";
  caption: string | null;
  alt: string | null;
  width: number | null;
  height: number | null;
  isAlive: boolean;
  isFavourite: boolean;
  tripSlug: string | null;
  tripTitle: string | null;
};

export type PersonRef = { id: string; name: string; slug: string };

export type Trip = {
  id: string;
  slug: string;
  title: string;
  place: Place;
  country: string;
  region: string | null;
  start: string;
  end: string | null;
  precision: "EXACT" | "MONTH";
  description: string | null;
  cover: Photo | null;
  moods: string[];
  people: PersonRef[];
  media: Photo[];
  memories: { id: string; content: string }[];
};

export type Destination = {
  id: string;
  place: Place;
  status: DestinationStatus;
  reason: string | null;
  image: string | null;
};

export type Memory = {
  id: string;
  content: string;
  tripSlug: string | null;
  tripTitle: string | null;
};

export type Learning = {
  id: string;
  content: string;
  category: LearningCategory;
  tripSlug: string | null;
  tripTitle: string | null;
};

export type Postcard = {
  id: string;
  message: string;
  date: string;
  place: Place | null;
  image: string | null;
  tripSlug: string | null;
};

export type Person = {
  id: string;
  name: string;
  slug: string;
  photo: string | null;
  notes: string | null;
  tripIds: string[];
};

export type Why = { content: string; version: number; createdAt: string };

/** Everything the public site may show — published journeys only. */
export type ArchiveSnapshot = {
  source: "database" | "demo" | "empty";
  trips: Trip[]; // newest first
  destinations: Destination[];
  people: Person[];
  memories: Memory[];
  learnings: Learning[];
  postcards: Postcard[];
  why: Why | null;
};

export type ArchiveStats = {
  trips: number;
  places: number;
  daysAway: number;
  people: number;
  photos: number;
  videos: number;
  countries: number;
};
