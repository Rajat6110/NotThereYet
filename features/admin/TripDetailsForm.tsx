"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateTrip } from "@/lib/actions/trips";
import { Field, inputCls } from "@/features/admin/wizard/fields";

export type TripDetails = {
  id: string;
  title: string;
  locationName: string;
  country: string;
  region: string | null;
  startDate: string; // yyyy-mm-dd for inputs
  endDate: string;
  precision: "EXACT" | "MONTH";
  description: string;
  status: "DRAFT" | "PUBLISHED";
};

function toInputDate(iso: Date | string | null): string {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

export function TripDetailsForm({ trip }: { trip: TripDetails }) {
  const router = useRouter();
  const [title, setTitle] = useState(trip.title);
  const [locationName, setLocationName] = useState(trip.locationName);
  const [country, setCountry] = useState(trip.country);
  const [region, setRegion] = useState(trip.region ?? "");
  const [startDate, setStartDate] = useState(toInputDate(trip.startDate));
  const [endDate, setEndDate] = useState(toInputDate(trip.endDate));
  const [precision, setPrecision] = useState<"EXACT" | "MONTH">(trip.precision);
  const [description, setDescription] = useState(trip.description);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await updateTrip(trip.id, {
        title,
        locationName,
        country,
        region: region || null,
        startDate: new Date(startDate).toISOString(),
        endDate: endDate ? new Date(endDate).toISOString() : null,
        datePrecision: precision,
        description,
      });
      setSaved(true);
      router.refresh();
      window.setTimeout(() => setSaved(false), 2400);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="space-y-6"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="TITLE">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
        </Field>
        <Field label="PLACE">
          <input value={locationName} onChange={(e) => setLocationName(e.target.value)} className={inputCls} />
        </Field>
        <Field label="COUNTRY">
          <input value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} />
        </Field>
        <Field label="REGION">
          <input value={region} onChange={(e) => setRegion(e.target.value)} className={inputCls} />
        </Field>
        <Field label={precision === "MONTH" ? "STARTED (MONTH)" : "STARTED"}>
          <input type={precision === "MONTH" ? "month" : "date"} value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
        </Field>
        <Field label="ENDED (OPTIONAL)">
          <input type={precision === "MONTH" ? "month" : "date"} value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputCls} />
        </Field>
      </div>

      <div className="flex gap-2">
        {(["EXACT", "MONTH"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPrecision(p)}
            className={
              "border px-4 py-2 text-meta-sm uppercase tracking-hair " +
              (precision === p ? "border-forest bg-forest text-paper" : "border-paper-line text-ink/60 hover:border-ochre hover:text-ochre")
            }
          >
            {p === "EXACT" ? "EXACT DATES" : "MONTH ONLY"}
          </button>
        ))}
      </div>

      <Field label="OPTIONAL MEMORY" hint="One honest line beats a page of performance.">
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} maxLength={2000} className={inputCls + " resize-y font-serif text-lg italic"} />
      </Field>

      {error && (
        <p role="alert" className="border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
          {error}
        </p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={busy}
          className="bg-forest px-8 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
        >
          {busy ? "SAVING…" : "SAVE"}
        </button>
        {saved && <span aria-live="polite" className="text-meta-sm uppercase text-moss">SAVED</span>}
      </div>
    </form>
  );
}