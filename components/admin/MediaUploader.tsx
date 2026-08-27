"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cx } from "@/lib/cx";

type Item = {
  key: string;
  name: string;
  progress: number;
  status: "waiting" | "uploading" | "saving" | "done" | "error";
  error?: string;
  file: File;
};

function probeImage(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    if (!file.type.startsWith("image/")) return resolve(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve(null);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

function probeVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    if (!file.type.startsWith("video/")) return resolve(null);
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      resolve(Math.round(video.duration));
      URL.revokeObjectURL(url);
    };
    video.onerror = () => {
      resolve(null);
      URL.revokeObjectURL(url);
    };
    video.src = url;
  });
}

/** Upload one file to its signed slot with real progress, then commit the row. */
async function uploadOne(
  item: Item,
  tripId: string | null,
  onProgress: (pct: number) => void
): Promise<void> {
  const slotRes = await fetch("/api/media/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tripId, mimeType: item.file.type }),
  });
  if (!slotRes.ok) {
    const body = await slotRes.json().catch(() => ({}));
    throw new Error(body.error ?? "Could not open an upload slot.");
  }
  const { signedUrl, path } = (await slotRes.json()) as { signedUrl: string; path: string };

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 90));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}).`));
    xhr.onerror = () => reject(new Error("Upload failed. Check the connection and retry."));
    xhr.send(item.file);
  });

  onProgress(95);

  const [dims, duration] = await Promise.all([probeImage(item.file), probeVideoDuration(item.file)]);

  const commitRes = await fetch("/api/media/commit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      path,
      mimeType: item.file.type,
      mediaType: item.file.type.startsWith("video/") ? "video" : "photo",
      fileSize: item.file.size,
      width: dims?.width ?? null,
      height: dims?.height ?? null,
      durationSec: duration ?? null,
      tripId,
    }),
  });
  if (!commitRes.ok) {
    const body = await commitRes.json().catch(() => ({}));
    throw new Error(body.error ?? "Could not save that upload.");
  }
  onProgress(100);
}

/**
 * Drop photos or videos in — nothing else is asked first. Metadata comes later,
 * on the owner's terms. This is the inbox ritual made visible.
 */
export function MediaUploader({
  tripId = null,
  compact = false,
}: {
  tripId?: string | null;
  compact?: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const update = useCallback((key: string, patch: Partial<Item>) => {
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, ...patch } : it)));
  }, []);

  const startUploads = useCallback(
    async (files: File[]) => {
      const fresh: Item[] = files.map((f) => ({
        key: `${f.name}-${f.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        file: f,
        progress: 0,
        status: "waiting",
      }));
      setItems((prev) => [...prev, ...fresh]);

      for (const item of fresh) {
        update(item.key, { status: "uploading" });
        try {
          await uploadOne(item, tripId, (pct) => update(item.key, { progress: pct }));
          update(item.key, { status: "done", progress: 100 });
          router.refresh();
        } catch (e) {
          update(item.key, {
            status: "error",
            error: e instanceof Error ? e.message : "Something went wrong.",
          });
        }
      }
    },
    [tripId, router, update]
  );

  const retry = async (item: Item) => {
    update(item.key, { status: "uploading", progress: 0, error: undefined });
    try {
      await uploadOne(item, tripId, (pct) => update(item.key, { progress: pct }));
      update(item.key, { status: "done", progress: 100 });
      router.refresh();
    } catch (e) {
      update(item.key, { status: "error", error: e instanceof Error ? e.message : "Still failing." });
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
    );
    if (files.length > 0) void startUploads(files);
  };

  const pending = items.filter((i) => i.status !== "done").length;

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Drop photos or videos here"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cx(
          "flex cursor-pointer flex-col items-center justify-center border border-dashed border-forest/30 bg-paper-b/60 px-6 text-center transition-colors hover:border-ochre/60",
          compact ? "py-8" : "py-14",
          dragging && "border-ochre bg-paper-c"
        )}
      >
        <p className="font-serif text-2xl italic text-forest">Drop them here.</p>
        <p className="mt-2 text-meta-sm uppercase tracking-hair text-ink/50">
          PHOTOS OR VIDEOS · NOTHING ELSE ASKED YET
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length > 0) void startUploads(files);
            e.target.value = "";
          }}
        />
      </div>

      {items.length > 0 && (
        <ul className="mt-6 space-y-3" aria-live="polite">
          {items.map((item) => (
            <li key={item.key} className="flex items-center gap-4 bg-paper-b px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-meta uppercase text-ink/70">{item.name}</p>
                <div className="mt-1 h-[3px] w-full bg-paper-line">
                  <div
                    className={cx("h-full transition-all", item.status === "error" ? "bg-ochre-deep" : "bg-moss")}
                    style={{ width: `${item.status === "error" ? 100 : item.progress}%` }}
                  />
                </div>
                {item.error && <p className="mt-1 text-meta-sm uppercase text-ochre-deep">{item.error}</p>}
              </div>
              <span className="shrink-0 text-meta-sm uppercase text-moss">
                {item.status === "done"
                  ? "KEPT"
                  : item.status === "error"
                    ? "FAILED"
                    : `${item.progress}%`}
              </span>
              {item.status === "error" && (
                <button
                  type="button"
                  onClick={() => void retry(item)}
                  className="shrink-0 text-meta-sm uppercase text-ochre hover:text-forest"
                >
                  RETRY
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {pending === 0 && items.length > 0 && (
        <p className="mt-4 text-meta-sm uppercase text-moss">ALL KEPT — ORGANISE WHENEVER YOU'RE READY.</p>
      )}
    </div>
  );
}