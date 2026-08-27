import { prisma } from "@/lib/prisma";
import { LearningManager, LearningList } from "@/features/admin/LearningManager";

export default async function AdminLearningPage() {
  const [learnings, trips] = await Promise.all([
    prisma.learning.findMany({ orderBy: { created_at: "desc" } }),
    prisma.trip.findMany({ orderBy: { start_date: "desc" }, select: { id: true, title: true } }),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow text-moss">LEARNINGS</p>
      <h1 className="display mt-3 text-chapter text-forest">Marginal notes</h1>
      <div className="mt-10 border border-paper-line bg-paper-b p-6 sm:p-8">
        <LearningManager tripOptions={trips} />
      </div>
      <div className="mt-12">
        <h2 className="eyebrow text-moss">KEPT — {learnings.length}</h2>
        <div className="mt-5">
          <LearningList
            items={learnings.map((l) => ({ id: l.id, content: l.content, category: l.category }))}
          />
        </div>
      </div>
    </div>
  );
}