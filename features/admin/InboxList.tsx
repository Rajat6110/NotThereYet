"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateMedia, deleteMedia } from "@/lib/actions/trips";

export type InboxItem = {
  id: string;
  public_url: string;
  media_type: string;
  caption: string | null;
  created_at: string;
};

/** The inbox ritual: things land here first; a trip gets chosen whenever. */
export function InboxList({
  items,
  trips,
}: {
  items: InboxItem[];
  trips: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function assign(mediaId: string, tripId: string) {
    startTransition(async () => {
      try {
        await updateMedia(mediaId, { tripId: tripId || null });
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't move that.");
      }
    });
  }

  function remove(mediaId: string) {
    if (!window.confirm("Delete this for good? It can't be recovered.")) return;
    startTransition(async () => {
      try {
        await deleteMedia(mediaId);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't delete that.");
      }
    });
  }

  return (
    <div>
      {error && (
        <p role="alert" className="mb-6 border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
          {error}
        </p>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="border border-paper-line bg-paper-b p-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-paper-c">
              {item.media_type === "video" ? (
                <video src={item.public_url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              ) : (
                <Image src={item.public_url} alt={item.caption ?? "Unorganised item"} fill sizes="(min-width:72rem) 22rem, 90vw" className="object-cover" loading="lazy" />
              )}
            </div>
            <div className="mt-4">
              <label htmlFor={`assign-${item.id}`} className="text-meta-sm uppercase tracking-hair text-ink/55">
                ASSIGN TO A JOURNEY
              </label>
              <select
                id={`assign-${item.id}`}
                value=""
                disabled={pending}
                onChange={(e) => assign(item.id, e.target.value)}
                className="mt-1 w-full border border-paper-line bg-paper px-2 py-2 text-meta uppercase outline-none focus:border-ochre"
              >
                <option value="">Choose…</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-meta-sm uppercase text-ink/40">
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  disabled={pending}
                  className="text-meta-sm uppercase text-moss hover:text-ochre-deep disabled:opacity-40"
                >
                  DELETE
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}