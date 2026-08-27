"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveLearning, deleteLearning } from "@/lib/actions/content";
import { Field, inputCls } from "@/features/admin/wizard/fields";
import type { LearningCategory } from "@prisma/client";

const CATEGORIES: LearningCategory[] = ["ABOUT_MYSELF", "ABOUT_PEOPLE", "ABOUT_PLACES", "ABOUT_TRAVEL", "OTHER"];

export function LearningManager({
  tripOptions,
}: {
  tripOptions: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<LearningCategory>("ABOUT_MYSELF");
  const [tripId, setTripId] = useState("");
  const [error, setError] = useState<string | null>(null);

  function add() {
    setError(null);
    startTransition(async () => {
      try {
        await saveLearning({ content, category, tripId: tripId || null });
        setContent("");
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't keep that.");
      }
    });
  }

  return (
    <section className="space-y-6">
      <h2 className="eyebrow text-moss">FILE A LEARNING</h2>
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem_12rem] sm:items-end">
        <Field label="ONE SENTENCE">
          <input value={content} onChange={(e) => setContent(e.target.value)} className={inputCls} placeholder="I don't need to see everything." />
        </Field>
        <Field label="FILED UNDER">
          <select value={category} onChange={(e) => setCategory(e.target.value as LearningCategory)} className={inputCls}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.replace(/_/g, " ")}</option>
            ))}
          </select>
        </Field>
        <Field label="FROM (OPTIONAL)">
          <select value={tripId} onChange={(e) => setTripId(e.target.value)} className={inputCls}>
            <option value="">No journey</option>
            {tripOptions.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </Field>
      </div>
      {error && (
        <p role="alert" className="border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={add}
        disabled={pending || !content.trim()}
        className="bg-forest px-6 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
      >
        KEEP IT
      </button>
    </section>
  );
}

export function LearningList({ items }: { items: Array<{ id: string; content: string; category: LearningCategory }> }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (items.length === 0) {
    return <p className="mt-8 text-meta uppercase text-ink/50">Nothing learned worth keeping yet.</p>;
  }

  return (
    <ul className="divide-y divide-paper-line border-y border-paper-line">
      {items.map((l) => (
        <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
          <span>
            <span className="font-serif text-xl italic text-forest">{l.content}</span>
            <span className="ml-3 text-meta-sm uppercase text-moss">{l.category.replace(/_/g, " ")}</span>
          </span>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (window.confirm("Let this one go?")) {
                startTransition(async () => {
                  await deleteLearning(l.id);
                  router.refresh();
                });
              }
            }}
            className="text-meta-sm uppercase text-moss hover:text-ochre-deep"
          >
            DELETE
          </button>
        </li>
      ))}
    </ul>
  );
}