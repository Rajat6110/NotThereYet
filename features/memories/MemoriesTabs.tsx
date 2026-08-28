"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cx } from "@/lib/cx";

const TABS = [
  { key: "travel", label: "Travel", href: "/memories" },
  { key: "alive", label: "Alive", href: "/memories?view=alive" },
  { key: "learnings", label: "Learnings", href: "/memories?view=learnings" },
] as const;

export type MemoriesView = (typeof TABS)[number]["key"];

export function MemoriesTabs({ current }: { current: MemoriesView }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <nav
      aria-label="Sections of the memory archive"
      className="flex flex-wrap gap-x-10 gap-y-3 border-b border-paper/15 pb-4"
    >
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          onClick={(e) => {
            e.preventDefault();
            const params = new URLSearchParams(searchParams.toString());
            if (tab.key === "travel") params.delete("view");
            else params.set("view", tab.key);
            router.push(tab.key === "travel" ? "/memories" : `/memories?view=${tab.key}`, { scroll: false });
          }}
          aria-current={current === tab.key ? "page" : undefined}
          className={cx(
            "text-meta uppercase tracking-meta transition-colors",
            current === tab.key ? "text-ochre" : "text-paper/60 hover:text-ochre-bright"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}