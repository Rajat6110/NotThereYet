"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { upsertDestination, deleteDestination } from "@/lib/actions/content";
import { Field, inputCls } from "@/features/admin/wizard/fields";
import type { DestinationStatus } from "@prisma/client";

const STATUSES: DestinationStatus[] = ["DREAMING", "SOMEDAY", "PLANNING", "BOOKED", "BEEN"];

export type ManagedDestination = {
  id: string;
  name: string;
  country: string;
  status: DestinationStatus;
  reason: string | null;
};

export function DestinationManager({ items }: { items: ManagedDestination[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [status, setStatus] = useState<DestinationStatus>("DREAMING");
  const [reason, setReason] = useState("");

  function add() {
    setError(null);
    startTransition(async () => {
      try {
        await upsertDestination({
          name,
          country,
          status,
          reason: reason || null,
          latitude: null,
          longitude: null,
        });
        setName("");
        setCountry("");
        setReason("");
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't save that place.");
      }
    });
  }

  function cycle(item: ManagedDestination) {
    const next = STATUSES[(STATUSES.indexOf(item.status) + 1) % STATUSES.length];
    startTransition(async () => {
      try {
        await upsertDestination({
          id: item.id,
          name: item.name,
          country: item.country,
          status: next,
          reason: item.reason ?? null,
        });
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't update that place.");
      }
    });
  }

  function remove(id: string) {
    if (!window.confirm("Take this place off the atlas?")) return;
    startTransition(async () => {
      try {
        await deleteDestination(id);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't remove that.");
      }
    });
  }

  return (
    <div className="space-y-12">
      <section>
        <h2 className="eyebrow text-moss">ADD A PLACE</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="NAME">
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Ladakh" />
          </Field>
          <Field label="COUNTRY">
            <input value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} placeholder="India" />
          </Field>
          <Field label="STATUS">
            <select value={status} onChange={(e) => setStatus(e.target.value as DestinationStatus)} className={inputCls}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="WHY (OPTIONAL)" hint="One line is plenty.">
            <input value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls} placeholder="I don't know why, it just calls." />
          </Field>
        </div>
        {error && (
          <p role="alert" className="mt-4 border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={add}
          disabled={pending || !name.trim() || !country.trim()}
          className="mt-6 bg-forest px-6 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
        >
          {pending ? "…" : "PIN IT TO THE ATLAS"}
        </button>
      </section>

      <section>
        <h2 className="eyebrow text-moss">ON THE MAP — {items.length}</h2>
        <ul className="mt-5 divide-y divide-paper-line border-y border-paper-line">
          {items.map((d) => (
            <li key={d.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-4">
              <span>
                <span className="font-serif text-xl text-forest">{d.name}</span>
                <span className="ml-3 text-meta-sm uppercase text-ink/45">{d.country}</span>
                {d.reason && <span className="block max-w-md font-serif italic text-ink/60">— {d.reason}</span>}
              </span>
              <span className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => cycle(d)}
                  disabled={pending}
                  title="Tap to move it along the statuses"
                  className="border border-paper-line px-3 py-1.5 text-meta-sm uppercase tracking-hair text-ochre hover:border-ochre disabled:opacity-40"
                >
                  {d.status}
                </button>
                <button
                  type="button"
                  onClick={() => remove(d.id)}
                  disabled={pending}
                  className="text-meta-sm uppercase text-moss hover:text-ochre-deep disabled:opacity-40"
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