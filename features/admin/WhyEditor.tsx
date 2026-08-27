"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveWhy } from "@/lib/actions/content";

export function WhyEditor({ current }: { current: string }) {
  const router = useRouter();
  const [content, setContent] = useState(current);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        setSaved(false);
        startTransition(async () => {
          try {
            await saveWhy(content);
            setSaved(true);
            router.refresh();
            window.setTimeout(() => setSaved(false), 2400);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Couldn't save the answer.");
          }
        });
      }}
      className="space-y-6"
    >
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={8}
        maxLength={4000}
        className="w-full resize-y border border-paper-line bg-paper px-4 py-3 font-serif text-xl italic leading-relaxed text-ink outline-none focus:border-ochre"
      />
      <p className="text-meta-sm uppercase text-ink/40">
        SAVING KEEPS THE OLD ANSWER AS A DATED VERSION — THAT'S THE WHOLE POINT.
      </p>
      {error && (
        <p role="alert" className="border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
          {error}
        </p>
      )}
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="bg-forest px-8 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-40"
        >
          {pending ? "SAVING…" : "SAVE THIS ANSWER"}
        </button>
        {saved && <span aria-live="polite" className="text-meta-sm uppercase text-moss">SAVED</span>}
      </div>
    </form>
  );
}