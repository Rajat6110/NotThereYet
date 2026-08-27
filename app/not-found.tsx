import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-paper paper-grain">
      <section className="mx-auto flex min-h-[60svh] max-w-page flex-col items-center justify-center px-4 text-center sm:px-6">
        <p className="eyebrow text-moss">NOT THERE</p>
        <h1 className="display mt-4 max-w-xl text-display text-forest">
          This page isn&rsquo;t here yet.
        </h1>
        <p className="mt-6 max-w-measure font-serif italic text-ink/70">
          Maybe it never was. The archive is still where you left it.
        </p>
        <Link
          href="/"
          className="mt-10 border-b border-ochre pb-0.5 text-meta uppercase tracking-meta text-ochre transition-colors hover:text-forest"
        >
          BACK TO THE ARCHIVE →
        </Link>
      </section>
    </div>
  );
}