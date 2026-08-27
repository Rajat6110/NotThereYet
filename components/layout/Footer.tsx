import { copyrightYear } from "@/lib/dates";

export function Footer() {
  return (
    <footer className="bg-forest text-paper">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-serif text-sm font-semibold tracking-hair">
            NOT THERE YET<span className="text-ochre">.</span>
          </p>
          <p className="mt-2 text-meta uppercase text-forest-mist">A personal archive.</p>
        </div>
        <p className="text-meta text-forest-mist">© {copyrightYear()} — Still going.</p>
      </div>
    </footer>
  );
}