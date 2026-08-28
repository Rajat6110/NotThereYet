"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cx } from "@/lib/cx";

const NAV = [
  { href: "/atlas", label: "ATLAS" },
  { href: "/memories", label: "MEMORIES" },
  { href: "/alongside", label: "ALONGSIDE" },
  { href: "/postcards", label: "POSTCARDS" },
  { href: "/journey", label: "JOURNEY" },
  { href: "/somewhere", label: "SOMEWHERE" },
  { href: "/why", label: "WHY" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-paper/10 bg-[#0e1410]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-page items-center justify-between px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="font-serif text-xl font-semibold tracking-hair text-paper transition-colors duration-300 hover:text-ochre sm:text-2xl"
          aria-label="NOT THERE YET. — home"
        >
          NOT THERE YET<span className="text-ochre">.</span>
        </Link>

        <nav className="hidden items-center md:flex" aria-label="Index">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname.startsWith(item.href) ? "page" : undefined}
              className={cx(
                "draw-line px-2.5 text-meta-sm uppercase tracking-meta transition-colors duration-300 hover:text-ochre",
                pathname.startsWith(item.href) ? "text-ochre" : "text-paper/70"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center text-meta-sm uppercase text-paper/70 hover:text-ochre md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close index" : "Open index"}
        >
          {open ? "CLOSE" : "INDEX"}
        </button>
      </div>

      {open && (
        <nav aria-label="Index" className="border-t border-paper/10 bg-[#0e1410]/95 backdrop-blur-md md:hidden">
          <ul className="mx-auto max-w-page space-y-1 px-4 py-4 sm:px-6">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cx(
                    "block py-2 font-serif text-2xl text-paper/85 transition-colors hover:text-ochre",
                    pathname.startsWith(item.href) && "text-ochre"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/about"
                onClick={() => setOpen(false)}
                className="block py-2 text-meta uppercase text-paper/60"
              >
                About this archive
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}