import { prisma } from "@/lib/prisma";
import { TripWizard } from "@/features/admin/TripWizard";

export default async function NewTripPage() {
  const [locations, people] = await Promise.all([
    prisma.location.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, country: true, region: true, latitude: true, longitude: true },
    }),
    prisma.person.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <TripWizard
      locations={locations}
      people={people}
    />
  );
}