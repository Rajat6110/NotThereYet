import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main"
      className="flex min-h-[100svh] flex-col items-start justify-center bg-[radial-gradient(ellipse_at_30%_30%,#16294a_0%,#0b1422_60%)] px-6 sm:px-16"
    >
      <Link href="/" className="font-shout text-lg uppercase tracking-[0.06em] text-snow">
        Not there yet<span className="text-amber">.</span>
      </Link>
      <h1 className="display mt-16 max-w-2xl text-[clamp(2.5rem,7vw,5rem)] text-snow">
        Nothing is kept at this address.
      </h1>
      <p className="mt-5 max-w-md font-serif text-xl italic text-snow/75">
        The page may have moved, or the journey may still be a draft.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="rounded-full bg-amber px-5 py-2.5 font-medium text-night hover:bg-amber-soft">
          Go to the front page
        </Link>
        <Link href="/atlas" className="rounded-full border border-snow/25 px-5 py-2.5 text-snow hover:border-snow/60">
          Open the atlas
        </Link>
      </div>
    </main>
  );
}
