"use client";

import { StepHeader, WizardNav, inputCls } from "@/features/admin/wizard/fields";

export function MemoryStep({
  memory,
  setMemory,
  onBack,
  onNext,
  busy,
}: {
  memory: string;
  setMemory: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}) {
  return (
    <section className="space-y-8">
      <StepHeader eyebrow="STEP SIX" title="Anything worth keeping?" note="One honest line beats a page of performance. Skipping is a complete answer." />
      <textarea
        value={memory}
        onChange={(e) => setMemory(e.target.value)}
        rows={6}
        maxLength={2000}
        placeholder="Felt good. That counts."
        className={inputCls + " resize-y font-serif text-lg italic"}
      />
      <p className="text-meta-sm uppercase text-ink/40">{memory.length}/2000</p>
      <WizardNav onBack={onBack} onNext={onNext} nextLabel="Keep it" busy={busy} />
    </section>
  );
}

export function PublishStep({
  onBack,
  onPublish,
  onSaveDraft,
  busy,
}: {
  onBack: () => void;
  onPublish: () => void;
  onSaveDraft: () => void;
  busy: boolean;
}) {
  return (
    <section className="space-y-10">
      <StepHeader
        eyebrow="STEP SEVEN"
        title="Ready when you are."
        note="Publishing puts the journey on the atlas, the memories and the running numbers straight away. A draft stays between you and the archive."
      />
      <div className="flex flex-wrap gap-4">
        <button
          type="button"
          onClick={onPublish}
          disabled={busy}
          className="bg-forest px-8 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
        >
          {busy ? "PUBLISHING…" : "PUBLISH"}
        </button>
        <button
          type="button"
          onClick={onSaveDraft}
          disabled={busy}
          className="border border-forest/30 px-8 py-3 text-meta uppercase tracking-meta text-forest transition-colors hover:border-ochre hover:text-ochre disabled:opacity-40"
        >
          KEEP AS DRAFT
        </button>
      </div>
    </section>
  );
}