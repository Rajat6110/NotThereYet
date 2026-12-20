/** The opening of every inner page: a title, and a sentence if it helps. */
export function PageIntro({
  title,
  lead,
  children,
  wide = false,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <header className={`mx-auto px-5 pb-12 pt-32 sm:px-8 md:pt-40 ${wide ? "max-w-wide" : "max-w-wide"}`}>
      <h1 className="display max-w-4xl animate-rise text-[clamp(2.75rem,7vw,5.5rem)] text-snow">{title}</h1>
      {lead && (
        <p className="mt-6 max-w-2xl animate-rise font-serif text-[1.375rem] leading-snug text-snow/75 [animation-delay:120ms]">
          {lead}
        </p>
      )}
      {children}
    </header>
  );
}
