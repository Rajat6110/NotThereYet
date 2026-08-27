"use client";

import { Field, StepHeader, WizardNav, inputCls } from "@/features/admin/wizard/fields";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { MOOD_TAGS } from "@/types";
import type { WizardPerson } from "@/features/admin/TripWizardTypes";
import { cx } from "@/lib/cx";

export function WhoStep({
  people,
  selected,
  setSelected,
  newName,
  setNewName,
  onBack,
  onNext,
  busy,
}: {
  people: WizardPerson[];
  selected: string[];
  setSelected: (ids: string[]) => void;
  newName: string;
  setNewName: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}) {
  return (
    <section className="space-y-8">
      <StepHeader eyebrow="STEP THREE" title="Who was there?" />
      <div className="flex flex-wrap gap-2">
        {people.map((p) => {
          const on = selected.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                setSelected(on ? selected.filter((id) => id !== p.id) : [...selected, p.id])
              }
              className={
                "border px-4 py-2 font-serif text-lg " +
                (on ? "border-forest bg-forest text-paper" : "border-paper-line text-ink/70 hover:border-ochre hover:text-ochre")
              }
            >
              {p.name}
            </button>
          );
        })}
        {people.length === 0 && (
          <p className="text-meta uppercase text-ink/50">No one kept yet — add them below.</p>
        )}
      </div>
      <Field label="SOMEONE NEW?" hint="They become a reusable record for every trip after this.">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className={inputCls}
          placeholder="A name — even just a first one"
        />
        {newName.trim() && (
          <span className="mt-2 block text-meta-sm uppercase text-moss">
            WILL BE ADDED WHEN YOU CONTINUE
          </span>
        )}
      </Field>
      <WizardNav onBack={onBack} onNext={onNext} nextLabel="Save & continue" busy={busy} />
    </section>
  );
}

export function FeelStep({
  moods,
  toggleMood,
  onBack,
  onNext,
  busy,
}: {
  moods: string[];
  toggleMood: (m: string) => void;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}) {
  return (
    <section className="space-y-8">
      <StepHeader
        eyebrow="STEP FOUR"
        title="What did it feel like?"
        note="Optional, always. Words like QUIET or UNEXPECTED — never a rating."
      />
      <div className="flex flex-wrap gap-2">
        {MOOD_TAGS.map((m) => {
          const on = moods.includes(m.name);
          return (
            <button
              key={m.slug}
              type="button"
              onClick={() => toggleMood(m.name)}
              aria-pressed={on}
              className={cx(
                "border px-4 py-2 text-meta-sm uppercase tracking-hair",
                on ? "border-forest bg-forest text-paper" : "border-paper-line text-ink/60 hover:border-ochre hover:text-ochre"
              )}
            >
              {m.name}
            </button>
          );
        })}
      </div>
      <WizardNav onBack={onBack} onNext={onNext} nextLabel="Continue" busy={busy} />
    </section>
  );
}

export function MediaStep({ tripId }: { tripId: string }) {
  return (
    <section className="space-y-8">
      <StepHeader
        eyebrow="STEP FIVE"
        title="Bring the photographs."
        note="Drop everything in now — covers, favourites and captions can wait until later."
      />
      <MediaUploader tripId={tripId} />
    </section>
  );
}