"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteTrip, updateTrip } from "@/lib/actions/trips";

export function TripStatusControls({
  tripId,
  status,
  slug,
}: {
  tripId: string;
  status: "DRAFT" | "PUBLISHED";
  slug: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      {status === "DRAFT" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await updateTrip(tripId, { status: "PUBLISHED" });
              router.refresh();
            })
          }
          className="bg-forest px-6 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
        >
          {pending ? "PUBLISHING…" : "PUBLISH"}
        </button>
      ) : (
        <>
          <a href={`/trips/${slug}`} className="text-meta-sm uppercase text-moss hover:text-ochre">
            VIEW PUBLIC PAGE →
          </a>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await updateTrip(tripId, { status: "DRAFT" });
                router.refresh();
              })
            }
            className="border border-forest/30 px-6 py-3 text-meta uppercase tracking-meta text-forest transition-colors hover:border-ochre hover:text-ochre disabled:opacity-40"
          >
            UNPUBLISH
          </button>
        </>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (window.confirm("Delete this journey and all of its media? This cannot be undone.")) {
            startTransition(async () => {
              await deleteTrip(tripId);
              router.push("/admin/trips");
            });
          }
        }}
        className="text-meta-sm uppercase text-moss transition-colors hover:text-ochre-deep disabled:opacity-40"
      >
        DELETE JOURNEY
      </button>
    </div>
  );
}