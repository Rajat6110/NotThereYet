import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Tilt } from "@/components/ui/Tilt";
import { tripDates } from "@/lib/dates";
import type { Trip } from "@/lib/archive/types";

/** A journey as a tall print you can lean into. */
export function TripCard({ trip, sizes, priority }: { trip: Trip; sizes: string; priority?: boolean }) {
  return (
    <Link href={`/trips/${trip.slug}`} className="group block focus-visible:outline-offset-4">
      <Tilt className="overflow-hidden rounded-[1.25rem]">
        {trip.cover ? (
          <Photo
            src={trip.cover.url}
            alt={trip.cover.alt ?? trip.title}
            sizes={sizes}
            priority={priority}
            className="aspect-[4/5]"
            imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex aspect-[4/5] items-end bg-night-raised p-6">
            <span className="font-serif text-2xl italic text-mist">No photographs yet</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-night-deep/90 via-night-deep/40 to-transparent p-5 pt-20">
          <p className="text-sm text-snow/75">{tripDates(trip)}</p>
          <h3 className="display mt-1 text-[1.9rem] text-snow">{trip.title}</h3>
          <p className="mt-1 text-sm text-snow/70">
            {trip.place.name}, {trip.country}
          </p>
        </div>
      </Tilt>
    </Link>
  );
}
