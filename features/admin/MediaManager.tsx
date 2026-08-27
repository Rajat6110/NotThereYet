"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateMedia, deleteMedia } from "@/lib/actions/trips";
import { cx } from "@/lib/cx";

export type ManagedMedia = {
  id: string;
  public_url: string;
  media_type: string;
  caption: string | null;
  alt_text: string | null;
  is_cover: boolean;
  is_favourite: boolean;
  is_alive: boolean;
};

/** Cover, favourite, Alive, captions — the same photo, three lives, no copies. */
export function MediaManager({ tripId, items }: { tripId: string; items: ManagedMedia[] }) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    try {
      await fn();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return <p className="text-meta uppercase text-ink/50">No media yet — drop some in above.</p>;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m) => (
        <li key={m.id} className={cx("border bg-paper-b p-3", m.is_cover ? "border-ochre" : "border-paper-line")}>
          <div className="relative aspect-[4/3] overflow-hidden bg-paper-c">
            {m.media_type === "video" ? (
              <video src={m.public_url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
            ) : (
              <Image src={m.public_url} alt={m.alt_text ?? ""} fill sizes="(min-width:72rem) 22rem, 90vw" className="object-cover" loading="lazy" />
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <Toggle
              label="COVER"
              on={m.is_cover}
              disabled={busy}
              onClick={() => void act(() => updateMedia(m.id, { tripId, isCover: true }))}
            />
            <Toggle
              label="FAVOURITE"
              on={m.is_favourite}
              disabled={busy}
              onClick={() => void act(() => updateMedia(m.id, { isFavourite: !m.is_favourite }))}
            />
            <Toggle
              label="ALIVE"
              on={m.is_alive}
              disabled={busy}
              onClick={() => void act(() => updateMedia(m.id, { isAlive: !m.is_alive }))}
            />
          </div>

          <button
            type="button"
            onClick={() => setOpenId(openId === m.id ? null : m.id)}
            className="mt-2 text-meta-sm uppercase text-moss hover:text-ochre"
            aria-expanded={openId === m.id}
          >
            {openId === m.id ? "HIDE DETAILS" : "CAPTION / ALT"}
          </button>

          {openId === m.id && (
            <CaptionEditor
              media={m}
              busy={busy}
              onSave={(caption, altText) => act(() => updateMedia(m.id, { caption, altText }))}
              onDelete={() => {
                if (window.confirm("Delete this for good? It can't be recovered.")) {
                  void act(() => deleteMedia(m.id));
                }
              }}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

function Toggle({
  label,
  on,
  onClick,
  disabled,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      disabled={disabled}
      className={cx(
        "border px-2 py-1 text-[10px] uppercase tracking-hair transition-colors",
        on ? "border-forest bg-forest text-paper" : "border-paper-line text-ink/55 hover:border-ochre hover:text-ochre",
        disabled && "opacity-40"
      )}
    >
      {label}
    </button>
  );
}

function CaptionEditor({
  media,
  busy,
  onSave,
  onDelete,
}: {
  media: ManagedMedia;
  busy: boolean;
  onSave: (caption: string | null, alt: string | null) => Promise<void>;
  onDelete: () => void;
}) {
  const [caption, setCaption] = useState(media.caption ?? "");
  const [alt, setAlt] = useState(media.alt_text ?? "");

  return (
    <div className="mt-3 space-y-2 border-t border-paper-line pt-3">
      <input
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Caption (optional)"
        className="w-full border border-paper-line bg-paper px-2 py-1.5 text-sm outline-none focus:border-ochre"
      />
      <input
        value={alt}
        onChange={(e) => setAlt(e.target.value)}
        placeholder="Alt text (optional, helps everyone)"
        className="w-full border border-paper-line bg-paper px-2 py-1.5 text-sm outline-none focus:border-ochre"
      />
      <div className="flex justify-between">
        <button
          type="button"
          disabled={busy}
          onClick={() => void onSave(caption || null, alt || null)}
          className="text-meta-sm uppercase text-forest hover:text-ochre disabled:opacity-40"
        >
          SAVE DETAILS
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onDelete}
          className="text-meta-sm uppercase text-moss hover:text-ochre-deep disabled:opacity-40"
        >
          DELETE
        </button>
      </div>
    </div>
  );
}