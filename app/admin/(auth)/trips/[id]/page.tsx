import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TripDetailsForm } from "@/features/admin/TripDetailsForm";
import { MediaManager } from "@/features/admin/MediaManager";
import { TripStatusControls } from "@/features/admin/TripStatusControls";
import { MediaUploader } from "@/components/admin/MediaUploader";

export default async function AdminTripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      location: true,
      media: { orderBy: { created_at: "asc" } },
    },
  });
  if (!trip) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <p className="eyebrow text-moss">
            EDITING · {trip.status === "DRAFT" ? "DRAFT" : "PUBLISHED"}
          </p>
          <h1 className="display mt-2 text-chapter text-forest">{trip.title}</h1>
        </div>
        <Link href="/admin/trips" className="text-meta-sm uppercase text-moss hover:text-ochre">
          ← ALL JOURNEYS
        </Link>
      </div>

      <section className="mt-10 border border-paper-line bg-paper-b p-6 sm:p-8">
        <h2 className="eyebrow mb-6 text-moss">THE ESSENTIALS</h2>
        <TripDetailsForm
          trip={{
            id: trip.id,
            title: trip.title,
            locationName: trip.location.name,
            country: trip.country,
            region: trip.region,
            startDate: trip.start_date.toISOString(),
            endDate: trip.end_date ? trip.end_date.toISOString() : "",
            precision: trip.date_precision,
            description: trip.description ?? "",
            status: trip.status,
          }}
        />
      </section>

      <section className="mt-12">
        <h2 className="eyebrow text-moss">ADD MEDIA</h2>
        <div className="mt-5">
          <MediaUploader compact tripId={trip.id} />
        </div>
      </section>

      <section className="mt-14">
        <h2 className="eyebrow text-moss">THE KEEPSAKES — {trip.media.length}</h2>
        <p className="mt-3 max-w-measure text-ink/60">
          Cover, favourite, Alive — the same photo can hold all three lives without ever being copied.
        </p>
        <div className="mt-6">
          <MediaManager
            tripId={trip.id}
            items={trip.media.map((m) => ({
              id: m.id,
              public_url: m.public_url,
              media_type: m.media_type,
              caption: m.caption,
              alt_text: m.alt_text,
              is_cover: m.is_cover,
              is_favourite: m.is_favourite,
              is_alive: m.is_alive,
            }))}
          />
        </div>
      </section>

      <section className="mt-14 border-t border-paper-line pt-8">
        <TripStatusControls tripId={trip.id} status={trip.status} slug={trip.slug} />
      </section>
    </div>
  );
}