import Link from "next/link";
import { copyrightYear } from "@/lib/dates";

export function Footer() {
  return (
    <footer className="border-t border-night-line bg-night-deep">
      <div className="mx-auto grid max-w-wide gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-shout text-2xl uppercase tracking-[0.04em] text-snow">
            Not there yet<span className="text-amber">.</span>
          </p>
          <p className="mt-3 max-w-xs font-serif text-lg italic text-snow/70">
            A personal record of places, people, and everything in between.
          </p>
        </div>
        <nav aria-label="Archive" className="grid grid-cols-2 gap-x-6 gap-y-2 text-[0.9375rem] text-snow/75">
          <Link className="hover:text-amber" href="/atlas">Atlas</Link>
          <Link className="hover:text-amber" href="/memories">Memories</Link>
          <Link className="hover:text-amber" href="/journey">Journey</Link>
          <Link className="hover:text-amber" href="/alongside">Alongside</Link>
          <Link className="hover:text-amber" href="/postcards">Postcards</Link>
          <Link className="hover:text-amber" href="/somewhere">Somewhere</Link>
          <Link className="hover:text-amber" href="/why">Why</Link>
          <Link className="hover:text-amber" href="/about">About</Link>
        </nav>
        <div className="text-sm text-mist md:text-right">
          <p>© {copyrightYear()}, still going.</p>
          <Link href="/admin/login" className="mt-2 inline-block hover:text-snow">
            Studio sign-in
          </Link>
        </div>
      </div>
    </footer>
  );
}
