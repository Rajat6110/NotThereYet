import { prisma } from "@/lib/prisma";
import { DestinationManager } from "@/features/admin/DestinationManager";

export default async function AdminDestinationsPage() {
  const destinations = await prisma.destination.findMany({
    orderBy: { status: "asc" },
    include: { location: true },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-moss">THE ATLAS</p>
      <h1 className="display mt-3 text-chapter text-forest">Been, and next.</h1>
      <p className="mt-4 max-w-measure text-ink/70">
        Every place on the map lives here. A trip that gets published automatically
        turns its destination into BEEN.
      </p>
      <div className="mt-10">
        <DestinationManager
          items={destinations.map((d) => ({
            id: d.id,
            name: d.location.name,
            country: d.location.country,
            status: d.status,
            reason: d.reason,
          }))}
        />
      </div>
    </div>
  );
}