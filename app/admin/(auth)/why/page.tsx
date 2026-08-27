import { prisma } from "@/lib/prisma";
import { WhyEditor } from "@/features/admin/WhyEditor";
import { monthYear } from "@/lib/dates";

export default async function AdminWhyPage() {
  const versions = await prisma.whyTravel.findMany({ orderBy: { version: "desc" } });
  const current = versions.find((v) => v.is_current) ?? null;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow text-moss">WHY</p>
      <h1 className="display mt-3 text-chapter text-forest">The answer, for now.</h1>
      <p className="mt-4 max-w-measure text-ink/70">
        Honest is the only requirement here. «I don't completely know» has always been an acceptable answer.
      </p>

      <div className="mt-10 border border-paper-line bg-paper-b p-6 sm:p-8">
        <WhyEditor current={current?.content ?? ""} />
      </div>

      {versions.length > 0 && (
        <section className="mt-12">
          <h2 className="eyebrow text-moss">PAST ANSWERS</h2>
          <ul className="mt-5 space-y-6 border-l border-paper-line pl-6">
            {versions.map((v) => (
              <li key={v.id}>
                <p className="text-meta-sm uppercase tracking-hair text-ochre">
                  VERSION {v.version} · {monthYear(v.created_at)}{v.is_current ? " · CURRENT" : ""}
                </p>
                <p className={"mt-2 max-w-measure font-serif italic leading-relaxed " + (v.is_current ? "text-ink" : "text-ink/55")}>
                  {v.content}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}