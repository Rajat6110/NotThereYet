import { prisma } from "@/lib/prisma";
import { PostcardManager, PostcardList } from "@/features/admin/PostcardManager";

export default async function AdminPostcardsPage() {
  const [postcards, trips] = await Promise.all([
    prisma.postcard.findMany({ orderBy: { date: "desc" } }),
    prisma.trip.findMany({ orderBy: { start_date: "desc" }, select: { id: true, title: true } }),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-moss">POSTCARDS</p>
      <h1 className="display mt-3 text-chapter text-forest">Short messages to the future</h1>
      <div className="mt-10 border border-paper-line bg-paper-b p-6 sm:p-8">
        <PostcardManager trips={trips} />
      </div>
      <div className="mt-12">
        <h2 className="eyebrow text-moss">SENT — {postcards.length}</h2>
        <div className="mt-5">
          <PostcardList
            items={postcards.map((c) => ({
              id: c.id,
              message: c.message,
              date: new Date(c.date).toLocaleDateString(),
            }))}
          />
        </div>
      </div>
    </div>
  );
}