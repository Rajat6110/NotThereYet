"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePostcard, deletePostcard } from "@/lib/actions/content";
import { Field, inputCls } from "@/features/admin/wizard/fields";

export function PostcardManager({
  trips,
}: {
  trips: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [tripId, setTripId] = useState("");
  const [error, setError] = useState<string | null>(null);

  function send() {
    setError(null);
    startTransition(async () => {
      try {
        await savePostcard({ message, date, tripId: tripId || null });
        setMessage("");
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't send that forward.");
      }
    });
  }

  return (
    <section className="space-y-6">
      <h2 className="eyebrow text-moss">SEND ONE FORWARD</h2>
      <Field label="THE MESSAGE" hint="One line is enough — «Remember this.»">
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} maxLength={280} className={inputCls + " font-serif text-lg italic"} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="DATE">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
        </Field>
        <Field label="FROM A JOURNEY (OPTIONAL)">
          <select value={tripId} onChange={(e) => setTripId(e.target.value)} className={inputCls}>
            <option value="">No journey</option>
            {trips.map((t) => (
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
        onClick={send}
        disabled={pending || !message.trim()}
        className="bg-forest px-6 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
      >
        {pending ? "SENDING…" : "SEND IT FORWARD"}
      </button>
    </section>
  );
}

export function PostcardList({ items }: { items: Array<{ id: string; message: string; date: string }> }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (items.length === 0) {
    return <p className="mt-8 text-meta uppercase text-ink/50">Nothing sent forward yet.</p>;
  }

  return (
    <ul className="divide-y divide-paper-line border-y border-paper-line">
      {items.map((c) => (
        <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
          <span>
            <span className="font-serif text-xl italic text-forest">{c.message}</span>
            <span className="ml-3 text-meta-sm uppercase text-ink/45">{c.date}</span>
          </span>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (window.confirm("Take this postcard back?")) {
                startTransition(async () => {
                  await deletePostcard(c.id);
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