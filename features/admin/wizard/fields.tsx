import type { ReactNode } from "react";

export const inputCls =
  "mt-2 w-full border border-paper-line bg-paper px-3 py-2.5 text-ink outline-none focus:border-ochre";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <span className="text-meta-sm uppercase tracking-hair text-ink/60">{label}</span>
      {hint && <p className="mt-1 text-meta-sm text-ink/45">{hint}</p>}
      {children}
    </div>
  );
}

export function StepHeader({ eyebrow, title, note }: { eyebrow: string; title: string; note?: string }) {
  return (
    <header>
      <p className="eyebrow text-moss">{eyebrow}</p>
      <h2 className="display mt-2 font-serif text-3xl text-forest">{title}</h2>
      {note && <p className="mt-3 max-w-measure text-ink/70">{note}</p>}
    </header>
  );
}

export function WizardNav({
  onBack,
  onNext,
  nextLabel = "Continue",
  busy = false,
  disabled = false,
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  busy?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="mt-12 flex items-center justify-between">
      {onBack ? (
        <button type="button" onClick={onBack} className="text-meta-sm uppercase text-moss hover:text-ochre">
          ← BACK
        </button>
      ) : (
        <span />
      )}
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          disabled={busy || disabled}
          className="bg-forest px-8 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
        >
          {busy ? "…" : nextLabel}
        </button>
      )}
    </div>
  );
}