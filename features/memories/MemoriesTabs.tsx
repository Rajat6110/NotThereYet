import Link from "next/link";
import { cx } from "@/lib/cx";

const TABS = [
  { key: "travel", label: "Journeys", href: "/memories" },
  { key: "alive", label: "Marked alive", href: "/memories?view=alive" },
  { key: "learnings", label: "Learned", href: "/memories?view=learnings" },
] as const;

export type MemoriesView = (typeof TABS)[number]["key"];

export function MemoriesTabs({ current, counts }: { current: MemoriesView; counts: Record<MemoriesView, number> }) {
  return (
    <nav aria-label="Parts of the archive" className="mt-10 flex flex-wrap gap-2">
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          scroll={false}
          aria-current={current === tab.key ? "page" : undefined}
          className={cx(
            "rounded-full border px-4 py-2 text-[0.9375rem] transition-colors",
            current === tab.key
              ? "border-snow bg-snow text-night"
              : "border-night-line text-snow/75 hover:border-snow/40 hover:text-snow"
          )}
        >
          {tab.label} <span className={current === tab.key ? "text-night/60" : "text-mist"}>{counts[tab.key]}</span>
        </Link>
      ))}
    </nav>
  );
}
