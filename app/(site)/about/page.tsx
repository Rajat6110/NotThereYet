import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui/PageIntro";

export const metadata: Metadata = { title: "About this archive" };

export default function AboutPage() {
  return (
    <>
      <PageIntro title="A small record of a much bigger world." />
      <section className="mx-auto max-w-wide px-5 pb-28 sm:px-8">
        <div className="prose-diary max-w-[36rem] font-serif text-[1.3rem] leading-relaxed text-snow/85">
          <p>
            This is one person&rsquo;s travel archive and diary: places, journeys, photographs, the people alongside,
            and a few short messages to the future.
          </p>
          <p>
            No favourites lists, no ratings, no booking. Some entries are just a place, some dates and a folder of
            photos. That counts.
          </p>
          <p className="italic text-amber">Capture first. Organise later. Write only if you want to.</p>
          <p>
            The name means what it says: there are still places I haven&rsquo;t seen, and I&rsquo;m still figuring out
            who I am and where I&rsquo;m going.
          </p>
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/atlas" className="rounded-full bg-amber px-5 py-2.5 font-medium text-night hover:bg-amber-soft">
            Open the atlas
          </Link>
          <Link href="/admin/login" className="rounded-full border border-snow/25 px-5 py-2.5 text-snow hover:border-snow/60">
            Studio sign-in
          </Link>
        </div>
      </section>
    </>
  );
}
