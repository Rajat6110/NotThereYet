"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { signOut } from "@/lib/actions/auth";
import { cx } from "@/lib/cx";

const LINKS = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/trips/new", label: "+ New journey" },
  { href: "/admin/trips", label: "Journeys" },
  { href: "/admin/inbox", label: "Inbox" },
  { href: "/admin/destinations", label: "Atlas" },
  { href: "/admin/people", label: "People" },
  { href: "/admin/postcards", label: "Postcards" },
  { href: "/admin/learning", label: "Learnings" },
  { href: "/admin/why", label: "Why" },
];

export function AdminRail({ inboxCount }: { inboxCount: number }) {
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <aside className="flex h-full flex-col bg-forest text-paper">
      <div className="px-6 pb-8 pt-8">
        <Link href="/" className="font-serif text-lg font-semibold tracking-hair text-paper">
          NOT THERE YET<span className="text-ochre-bright">.</span>
        </Link>
        <p className="mt-1 text-meta-sm uppercase tracking-meta text-forest-mist">THE STUDIO</p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Studio">
        {LINKS.map((link) => {
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex items-center justify-between rounded-sm px-3 py-2.5 text-meta uppercase tracking-hair transition-colors",
                active ? "bg-forest-soft text-ochre-bright" : "text-paper/75 hover:bg-forest-soft/60 hover:text-paper",
                link.label === "+ New journey" && "mt-4 border border-dashed border-ochre-bright/50 text-ochre-bright hover:bg-ochre-bright/10"
              )}
            >
              {link.label}
              {link.href === "/admin/inbox" && inboxCount > 0 && (
                <span className="rounded-full bg-ochre px-2 py-0.5 text-[10px] font-semibold text-forest-deep">
                  {inboxCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-forest-line px-6 py-5">
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(async () => void (await signOut()))}
          className="text-meta-sm uppercase tracking-hair text-forest-mist transition-colors hover:text-ochre-bright disabled:opacity-50"
        >
          {pending ? "LEAVING…" : "SIGN OUT"}
        </button>
      </div>
    </aside>
  );
}