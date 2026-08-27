import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { dateRange } from "@/lib/dates";

export default async function AdminDashboard() {
  const user = await getSessionUser();
  const [trips, inbox, photos, videos, places] = await Promise.all([
    prisma.trip.findMany({
      orderBy: { updated_at: "desc" },
      take: 6,
      include: { location: true, _count: { select: { media: true } } },
    }),
    prisma.media.count({ where: { trip_id: null } }),
    prisma.media.count({ where: { media_type: "photo" } }),
    prisma.media.count({ where: { media_type: "video" } }),
    prisma.destination.count({ where: { status: "BEEN" } }),
  ]);
  const journeys = await prisma.trip.count();
  const drafts = trips.filter((t) => t.status === "DRAFT");

  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow text-moss">WELCOME BACK</p>
      <h1 className="display mt-3 text-chapter text-forest">
        {user?.email ? `Good to see you, ${user.email.split("@")[0]}.` : "Good to see you."}
      </h1>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/admin/trips/new"
          className="bg-forest px-6 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre"
        >
          + New journey
        </Link>
        <Link
          href="/admin/inbox"
          className="border border-forest/30 px-6 py-3 text-meta uppercase tracking-meta text-forest transition-colors hover:border-ochre hover:text-ochre"
        >
          Inbox{inbox > 0 ? ` · ${inbox} waiting` : ""}
        </Link>
      </div>

      <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8 border-y border-paper-line py-8 sm:grid-cols-4">
        {[
          { v: places, l: "PLACES" },
          { v: journeys, l: "JOURNEYS" },
          { v: photos, l: "PHOTOS" },
          { v: videos, l: "VIDEOS" },
        ].map((s) => (
          <div key={s.l}>
            <dd className="font-serif text-4xl text-forest">{s.v}</dd>
            <dt className="mt-1 text-meta-sm uppercase text-moss">{s.l}</dt>
          </div>
        ))}
      </dl>

      <section className="mt-12">
        <h2 className="eyebrow text-moss">RECENTLY TOUCHED</h2>
        {trips.length === 0 ? (
          <p className="mt-4 text-meta uppercase text-ink/50">
            No journeys yet — the first one starts above.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-paper-line">
            {trips.map((trip) => (
              <li key={trip.id}>
                <Link href={`/admin/trips/${trip.id}`} className="group flex items-baseline justify-between gap-6 py-4">
                  <span>
                    <span className="font-serif text-xl text-forest transition-colors group-hover:text-ochre">
                      {trip.title}
                    </span>
                    <span className="ml-3 text-meta-sm uppercase text-ink/45">
                      {dateRange(trip.start_date, trip.end_date)}
                    </span>
                  </span>
                  <span className={trip.status === "DRAFT" ? "text-meta-sm uppercase text-ochre" : "text-meta-sm uppercase text-moss"}>
                    {trip.status === "DRAFT" ? "DRAFT" : "PUBLISHED"} · {trip._count.media} MEDIA
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {drafts.length > 0 && (
        <p className="mt-8 text-meta uppercase text-ink/50">
          {drafts.length} DRAFT{drafts.length === 1 ? "" : "S"} WAITING TO BE FINISHED.
        </p>
      )}
    </div>
  );
}