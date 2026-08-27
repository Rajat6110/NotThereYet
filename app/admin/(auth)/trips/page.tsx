import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { dateRange } from "@/lib/dates";

export default async function AdminTripsPage() {
  const trips = await prisma.trip.findMany({
    orderBy: { start_date: "desc" },
    include: { location: true, _count: { select: { media: true, memories: true } } },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-baseline justify-between gap-6">
        <h1 className="display text-chapter text-forest">Journeys</h1>
        <Link href="/admin/trips/new" className="text-meta-sm uppercase text-ochre hover:text-forest">
          + NEW
        </Link>
      </div>

      {trips.length === 0 ? (
        <p className="mt-10 text-meta uppercase text-ink/50">Nothing logged yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-paper-line border-y border-paper-line">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link href={`/admin/trips/${trip.id}`} className="group flex items-baseline justify-between gap-6 py-5">
                <span className="min-w-0">
                  <span className="font-serif text-xl text-forest transition-colors group-hover:text-ochre">{trip.title}</span>
                  <span className="ml-3 hidden text-meta-sm uppercase text-ink/45 sm:inline">
                    {trip.location.name} · {dateRange(trip.start_date, trip.end_date)}
                  </span>
                </span>
                <span className={trip.status === "DRAFT" ? "shrink-0 text-meta-sm uppercase text-ochre" : "shrink-0 text-meta-sm uppercase text-moss"}>
                  {trip.status} · {trip._count.media}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}