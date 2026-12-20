import type { Metadata } from "next";
import { getArchive } from "@/lib/queries";
import { fullDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Why" };
export const dynamic = "force-dynamic";

export default async function WhyPage() {
  const { why } = await getArchive();
  return (
    <section className="mx-auto max-w-wide px-5 pb-28 pt-32 sm:px-8 md:pt-44">
      <p className="text-mist">
        Why I travel{why ? `, version ${why.version}, written ${fullDate(why.createdAt)}` : ""}
      </p>
      <p className="mt-8 max-w-4xl animate-rise font-serif text-[clamp(1.9rem,4.2vw,3.4rem)] leading-[1.22] text-snow">
        {why ? why.content : "I don't completely know why I travel."}
      </p>
      <p className="mt-14 max-w-xl text-mist">
        This answer is expected to change. That is the whole point of writing it down.
      </p>
    </section>
  );
}
