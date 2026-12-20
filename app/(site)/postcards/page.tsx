import type { Metadata } from "next";
import { getArchive } from "@/lib/queries";
import { PageIntro } from "@/components/ui/PageIntro";
import { PostcardFlip } from "@/components/postcards/PostcardFlip";

export const metadata: Metadata = { title: "Postcards" };
export const dynamic = "force-dynamic";

export default async function PostcardsPage() {
  const { postcards } = await getArchive();
  return (
    <>
      <PageIntro
        title="Postcards to later"
        lead="Short messages sent forward from somewhere, to whoever reads them next. Turn a card over to read it."
      />
      <div className="mx-auto max-w-wide px-5 pb-28 sm:px-8">
        {postcards.length === 0 ? (
          <p className="text-mist">No postcards sent forward yet.</p>
        ) : (
          <ul className="grid gap-10 md:grid-cols-2">
            {postcards.map((c, i) => (
              <li key={c.id} className={i % 2 ? "md:mt-16" : ""}>
                <PostcardFlip card={c} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
