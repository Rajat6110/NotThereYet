import { prisma } from "@/lib/prisma";
import { PeopleManager } from "@/features/admin/PeopleManager";

export default async function AdminPeoplePage() {
  const people = await prisma.person.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { trips: true } } },
  });

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-moss">ALONGSIDE</p>
      <h1 className="display mt-3 text-chapter text-forest">The people records</h1>
      <p className="mt-4 max-w-measure text-ink/70">
        Created once, selected — never retyped — on every trip they join.
      </p>
      <div className="mt-10">
        <PeopleManager
          people={people.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            photo_url: p.photo_url,
            notes: p.notes,
            journeyCount: p._count.trips,
          }))}
        />
      </div>
    </div>
  );
}