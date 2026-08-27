"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePerson, deletePerson } from "@/lib/actions/content";
import { Field, inputCls } from "@/features/admin/wizard/fields";

export type ManagedPerson = {
  id: string;
  name: string;
  slug: string;
  photo_url: string | null;
  notes: string | null;
  journeyCount: number;
};

export function PeopleManager({ people }: { people: ManagedPerson[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function save() {
    setError(null);
    startTransition(async () => {
      try {
        await savePerson({
          id: editingId,
          name,
          photoUrl: photoUrl || null,
          notes: notes || null,
        });
        setName("");
        setPhotoUrl("");
        setNotes("");
        setEditingId(null);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't keep them.");
      }
    });
  }

  return (
    <div className="space-y-12">
      <section>
        <h2 className="eyebrow text-moss">{editingId ? "EDIT SOMEONE" : "ADD SOMEONE"}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="NAME">
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="A name" />
          </Field>
          <Field label="PHOTO URL (OPTIONAL)">
            <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} className={inputCls} placeholder="https://…" />
          </Field>
          <Field label="NOTES (OPTIONAL)">
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} placeholder="Shows up with food." />
          </Field>
        </div>
        {error && (
          <p role="alert" className="mt-4 border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-4">
          <button
            type="button"
            onClick={save}
            disabled={pending || !name.trim()}
            className="bg-forest px-6 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
          >
            {pending ? "…" : editingId ? "SAVE" : "ADD THEM"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName("");
                setPhotoUrl("");
                setNotes("");
              }}
              className="text-meta-sm uppercase text-moss hover:text-ochre"
            >
              CANCEL
            </button>
          )}
        </div>
      </section>

      <section>
        <h2 className="eyebrow text-moss">ALONGSIDE — {people.length}</h2>
        <ul className="mt-5 divide-y divide-paper-line border-y border-paper-line">
          {people.map((p) => (
            <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-4">
              <span>
                <span className="font-serif text-xl text-forest">{p.name}</span>
                <span className="ml-3 text-meta-sm uppercase text-moss">
                  {p.journeyCount} JOURNEY{p.journeyCount === 1 ? "" : "S"}
                </span>
                {p.notes && <span className="block max-w-md font-serif italic text-ink/60">{p.notes}</span>}
              </span>
              <span className="flex gap-4">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setEditingId(p.id);
                    setName(p.name);
                    setPhotoUrl(p.photo_url ?? "");
                    setNotes(p.notes ?? "");
                    window.scrollTo({ top: 0 });
                  }}
                  className="text-meta-sm uppercase text-moss hover:text-ochre"
                >
                  EDIT
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    if (window.confirm(`Remove ${p.name}? Their journeys stay.`)) {
                      startTransition(async () => {
                        await deletePerson(p.id);
                        router.refresh();
                      });
                    }
                  }}
                  className="text-meta-sm uppercase text-moss hover:text-ochre-deep"
                >
                  REMOVE
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}