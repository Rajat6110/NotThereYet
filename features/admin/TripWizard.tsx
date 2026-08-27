"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createTripDraft, updateTrip, setTripMoods, setTripPeople } from "@/lib/actions/trips";
import { savePerson } from "@/lib/actions/content";
import type { WizardLocation, WizardPerson } from "@/features/admin/TripWizardTypes";
import { WhereStep, WhenStep } from "@/features/admin/wizard/WhereWhenSteps";
import { WhoStep, FeelStep, MediaStep } from "@/features/admin/wizard/WhoFeelSteps";
import { MemoryStep, PublishStep } from "@/features/admin/wizard/FinalSteps";

const STEPS = ["WHERE", "WHEN", "WHO", "FEEL", "MEDIA", "MEMORY", "PUBLISH"] as const;

/**
 * A calm flow, not a form wall: Where → When → (Who → Feel → Media →
 * an optional memory) → Publish. Nothing is required except a place and a when;
 * the draft is created the moment both exist.
 */
export function TripWizard({
  locations,
  people,
}: {
  locations: WizardLocation[];
  people: WizardPerson[];
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [tripId, setTripId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<WizardLocation | null>(null);
  const [country, setCountry] = useState("");
  const [region, setRegion] = useState("");
  const [newLatitude, setNewLatitude] = useState<number | null>(null);
  const [newLongitude, setNewLongitude] = useState<number | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [precision, setPrecision] = useState<"EXACT" | "MONTH">("EXACT");
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);
  const [newPersonName, setNewPersonName] = useState("");
  const [moods, setMoods] = useState<string[]>([]);
  const [memory, setMemory] = useState("");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return locations.filter((l) => l.name.toLowerCase().includes(q)).slice(0, 5);
  }, [locations, query]);

  function toggleMood(m: string) {
    setMoods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  }

  /** Creates the draft once Where + When exist; everything after edits in place. */
  async function begin() {
    setError(null);
    setBusy(true);
    try {
      // A person typed inline becomes a real record immediately, and rides along.
      let personIds = [...selectedPeople];
      const newName = newPersonName.trim();
      if (newName) {
        const existing = people.find((p) => p.name.toLowerCase() === newName.toLowerCase());
        const saved = await savePerson({ id: existing?.id ?? null, name: newName });
        if (!personIds.includes(saved.id)) personIds = [...personIds, saved.id];
        setNewPersonName("");
        setSelectedPeople(personIds);
      }

      const payload = {
        title,
        locationName: location?.name || query.trim(),
        country: country.trim(),
        region: region.trim() || null,
        latitude: location?.latitude ?? newLatitude,
        longitude: location?.longitude ?? newLongitude,
        startDate: new Date(startDate).toISOString(),
        endDate: endDate ? new Date(endDate).toISOString() : null,
        datePrecision: precision,
      };

      if (!tripId) {
        const res = await createTripDraft(payload);
        setTripId(res.id);
        await setTripPeople(res.id, personIds);
      } else {
        // Re-entered the When step — update in place instead of duplicating.
        await updateTrip(tripId, payload);
      }

      setStep(2); // Who
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't start the journey.");
    } finally {
      setBusy(false);
    }
  }

  async function persistMoods() {
    if (!tripId) return;
    setBusy(true);
    setError(null);
    try {
      await setTripMoods(tripId, moods);
      setStep(5);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save those.");
    } finally {
      setBusy(false);
    }
  }

  async function persistMemory() {
    if (!tripId) return;
    setBusy(true);
    setError(null);
    try {
      await updateTrip(tripId, { description: memory });
      setStep(6);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't keep that.");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (!tripId) return;
    setBusy(true);
    setError(null);
    try {
      await updateTrip(tripId, { status: "PUBLISHED" });
      router.push(`/admin/trips/${tripId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't publish just now. It stays safe as a draft.");
      setBusy(false);
    }
  }

  async function keepDraft() {
    if (!tripId) return;
    setBusy(true);
    try {
      await updateTrip(tripId, { description: memory });
    } finally {
      router.push(`/admin/trips/${tripId}`);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <ol className="flex flex-wrap gap-1 text-meta-sm uppercase tracking-hair text-ink/40" aria-label="Steps">
        {STEPS.map((label, i) => (
          <li key={label} className={"px-2 py-1 " + (i === step ? "bg-forest text-paper" : i < step ? "text-moss" : "")}>
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {error && (
        <p role="alert" className="mt-6 border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
          {error}
        </p>
      )}

      <div className="mt-10">
        {step === 0 && (
          <WhereStep
            title={title} setTitle={setTitle}
            query={query} setQuery={setQuery}
            location={location} setLocation={setLocation}
            country={country} setCountry={setCountry}
            region={region} setRegion={setRegion}
            latitude={newLatitude} setLatitude={setNewLatitude}
            longitude={newLongitude} setLongitude={setNewLongitude}
            matches={matches}
            busy={busy}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <WhenStep
            precision={precision} setPrecision={setPrecision}
            startDate={startDate} setStartDate={setStartDate}
            endDate={endDate} setEndDate={setEndDate}
            busy={busy}
            onBack={() => setStep(0)}
            onNext={begin}
          />
        )}

        {step === 2 && tripId && (
          <WhoStep
            people={people}
            selected={selectedPeople}
            setSelected={(ids) => void setTripPeople(tripId, ids).then(() => router.refresh())}
            newName={newPersonName}
            setNewName={setNewPersonName}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            busy={busy}
          />
        )}

        {step === 3 && tripId && (
          <FeelStep moods={moods} toggleMood={toggleMood} busy={busy} onBack={() => setStep(2)} onNext={persistMoods} />
        )}

        {step === 4 && tripId && <MediaStep tripId={tripId} />}

        {step === 5 && tripId && (
          <MemoryStep memory={memory} setMemory={setMemory} busy={busy} onBack={() => setStep(4)} onNext={persistMemory} />
        )}

        {step === 6 && tripId && (
          <PublishStep onBack={() => setStep(5)} onPublish={publish} onSaveDraft={keepDraft} busy={busy} />
        )}

        {step === 4 && (
          <div className="mt-10 flex items-center justify-between">
            <button type="button" onClick={() => setStep(3)} className="text-meta-sm uppercase text-moss hover:text-ochre">
              ← BACK
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="bg-forest px-8 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre"
            >
              CONTINUE
            </button>
          </div>
        )}
      </div>

      {tripId && step >= 4 && (
        <div className="mt-6 border-t border-paper-line pt-4">
          <Link href={`/admin/trips/${tripId}`} className="text-meta-sm uppercase text-moss hover:text-ochre">
            OPEN THE FULL EDITOR →
          </Link>
        </div>
      )}
    </div>
  );
}