"use client";

import { Field, StepHeader, WizardNav, inputCls } from "@/features/admin/wizard/fields";
import type { WizardLocation } from "@/features/admin/TripWizardTypes";

export function WhereStep({
  title,
  setTitle,
  query,
  setQuery,
  location,
  setLocation,
  country,
  setCountry,
  region,
  setRegion,
  latitude,
  setLatitude,
  longitude,
  setLongitude,
  matches,
  onNext,
  busy,
}: {
  title: string;
  setTitle: (v: string) => void;
  query: string;
  setQuery: (v: string) => void;
  location: WizardLocation | null;
  setLocation: (v: WizardLocation | null) => void;
  country: string;
  setCountry: (v: string) => void;
  region: string;
  setRegion: (v: string) => void;
  latitude: number | null;
  setLatitude: (v: number | null) => void;
  longitude: number | null;
  setLongitude: (v: number | null) => void;
  matches: WizardLocation[];
  onNext: () => void;
  busy: boolean;
}) {
  const ready = title.trim() && country.trim() && (location || query.trim());

  return (
    <section className="space-y-8">
      <StepHeader eyebrow="STEP ONE" title="Where did you go?" />
      <Field label="NAME THE JOURNEY" hint="Plain words work best — «Winter in Kyoto».">
        <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="Winter in Kyoto" />
      </Field>

      <Field label="PLACE — SEARCH YOURS, OR TYPE A NEW ONE" hint="Picking a kept place fills the country in for you.">
        <input
          value={location ? `${location.name}${location.country ? `, ${location.country}` : ""}` : query}
          onChange={(e) => {
            setLocation(null);
            setQuery(e.target.value);
          }}
          className={inputCls}
          placeholder="Kyoto…"
        />
        {!location && matches.length > 0 && (
          <ul className="mt-2 divide-y divide-paper-line border border-paper-line bg-paper-b">
            {matches.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => {
                    setLocation(m);
                    if (!country) setCountry(m.country);
                  }}
                  className="w-full px-3 py-2 text-left text-sm text-ink/80 hover:bg-paper-c"
                >
                  {m.name} · {m.country}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="COUNTRY">
          <input value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} placeholder="Japan" />
        </Field>
        <Field label="REGION (OPTIONAL)">
          <input value={region} onChange={(e) => setRegion(e.target.value)} className={inputCls} placeholder="Kansai" />
        </Field>
        {!location && (
          <>
            <Field label="LATITUDE (OPTIONAL)" hint="So the atlas can find it — e.g. 35.01">
              <input
                type="number"
                step="any"
                value={latitude ?? ""}
                onChange={(e) => setLatitude(e.target.value === "" ? null : Number(e.target.value))}
                className={inputCls}
              />
            </Field>
            <Field label="LONGITUDE (OPTIONAL)" hint="…and 135.77">
              <input
                type="number"
                step="any"
                value={longitude ?? ""}
                onChange={(e) => setLongitude(e.target.value === "" ? null : Number(e.target.value))}
                className={inputCls}
              />
            </Field>
          </>
        )}
      </div>

      <WizardNav onNext={onNext} busy={busy} disabled={!ready} />
    </section>
  );
}

export function WhenStep({
  precision,
  setPrecision,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onBack,
  onNext,
  busy,
}: {
  precision: "EXACT" | "MONTH";
  setPrecision: (p: "EXACT" | "MONTH") => void;
  startDate: string;
  setStartDate: (v: string) => void;
  endDate: string;
  setEndDate: (v: string) => void;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}) {
  return (
    <section className="space-y-8">
      <StepHeader
        eyebrow="STEP TWO"
        title="When was it?"
        note="Approximate is allowed. Pick «month only» and the archive says MAY 2026 instead of inventing a day."
      />
      <div className="flex gap-2">
        {(["EXACT", "MONTH"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPrecision(p)}
            className={
              "border px-4 py-2 text-meta-sm uppercase tracking-hair " +
              (precision === p
                ? "border-forest bg-forest text-paper"
                : "border-paper-line text-ink/60 hover:border-ochre hover:text-ochre")
            }
          >
            {p === "EXACT" ? "EXACT DATES" : "MONTH ONLY"}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={precision === "MONTH" ? "STARTED (MONTH)" : "STARTED"}>
          <input
            type={precision === "MONTH" ? "month" : "date"}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="ENDED (OPTIONAL)">
          <input
            type={precision === "MONTH" ? "month" : "date"}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className={inputCls}
          />
        </Field>
      </div>
      <WizardNav onBack={onBack} onNext={onNext} nextLabel="Start this journey" busy={busy} disabled={!startDate} />
    </section>
  );
}