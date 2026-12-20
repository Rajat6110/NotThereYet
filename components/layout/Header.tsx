"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";

const NAV = [
  { href: "/atlas", label: "Atlas" },
  { href: "/memories", label: "Memories" },
  { href: "/journey", label: "Journey" },
  { href: "/alongside", label: "Alongside" },
  { href: "/postcards", label: "Postcards" },
  { href: "/somewhere", label: "Somewhere" },
  { href: "/why", label: "Why" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation, and lock the page behind it while open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-500",
        scrolled || open ? "bg-night/85 backdrop-blur-md" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex max-w-wide items-center justify-between px-5 py-4 sm:px-8">
        <Link
          href="/"
          className="font-shout text-[1.05rem] uppercase tracking-[0.06em] text-snow transition-colors hover:text-amber"
          aria-label="Not There Yet — home"
        >
          Not there yet<span className="text-amber">.</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cx(
                "relative rounded-full px-3.5 py-1.5 text-[0.9375rem] transition-colors",
                isActive(item.href) ? "bg-snow/10 text-snow" : "text-snow/70 hover:text-snow"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="relative flex h-10 w-10 items-center justify-center rounded-full text-snow lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span
            className={cx(
              "absolute h-px w-5 bg-current transition-transform duration-300",
              open ? "rotate-45" : "-translate-y-1"
            )}
          />
          <span
            className={cx(
              "absolute h-px w-5 bg-current transition-transform duration-300",
              open ? "-rotate-45" : "translate-y-1"
            )}
          />
        </button>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className="h-[calc(100svh-4.5rem)] overflow-y-auto px-5 pb-10 pt-4 sm:px-8 lg:hidden"
      >
        <ul className="space-y-1">
          {NAV.map((item, i) => (
            <li key={item.href} className="animate-rise" style={{ animationDelay: `${i * 40}ms` }}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cx(
                  "block py-2 font-serif text-4xl transition-colors",
                  isActive(item.href) ? "text-amber" : "text-snow hover:text-amber"
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex gap-6 text-sm text-mist">
          <Link href="/about" className="hover:text-snow">
            About this archive
          </Link>
          <Link href="/admin/login" className="hover:text-snow">
            Studio
          </Link>
        </div>
      </nav>
    </header>
  );
}
