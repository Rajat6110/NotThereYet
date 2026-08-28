import Link from "next/link";
import { NaturePage } from "@/components/ui/NaturePage";
import { NATURE } from "@/lib/demo-images";

export default function NotFound() {
  return (
    <NaturePage src={NATURE.valleyMist} alt="A quiet valley under soft light">
      <section className="mx-auto flex min-h-[60svh] max-w-page flex-col items-center justify-center px-4 text-center sm:px-6">
        <p className="eyebrow text-forest-mist">NOT THERE</p>
        <h1 className="display mt-4 max-w-xl text-display text-paper">
          This page isn&rsquo;t here yet.
        </h1>
        <p className="mt-6 max-w-measure font-serif italic text-paper/75">
          Maybe it never was. The archive is still where you left it.
        </p>
        <Link
          href="/"
          className="mt-10 border-b border-ochre pb-0.5 text-meta uppercase tracking-meta text-ochre-bright transition-colors hover:text-paper"
        >
          BACK TO THE ARCHIVE →
        </Link>
      </section>
    </NaturePage>
  );
}