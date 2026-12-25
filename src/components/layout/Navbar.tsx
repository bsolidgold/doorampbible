"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AccountButton } from "./AccountButton";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/rules", label: "Rules" },
  { href: "/history", label: "History" },
  { href: "/stats", label: "Stats" },
  { href: "/games", label: "Games" },
  { href: "/standings", label: "Standings" },
  { href: "/schedule", label: "Schedule" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 bg-navy text-white border-b border-white/15">
      <nav aria-label="Main" className="shell h-16 flex items-center justify-between gap-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3 rounded focus-visible:outline-ice"
        >
          <Image
            src="/logos/dooSilhouette.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
          <span className="font-display text-2xl leading-none whitespace-nowrap">
            NDL Dooramp
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-2 h-full">
          <ul className="flex items-stretch h-full">
            {navLinks.map(({ href, label }) => (
              <li key={href} className="flex">
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={`flex items-center px-3.5 text-[0.9375rem] font-semibold border-y-4 border-t-transparent transition-colors focus-visible:outline-ice ${
                    isActive(href)
                      ? "border-b-flag text-white"
                      : "border-b-transparent text-white/75 hover:text-white hover:border-b-white/35"
                  }`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <AccountButton />
        </div>

        <button
          type="button"
          className="lg:hidden -mr-2 flex h-11 items-center gap-2.5 rounded px-2 text-[0.9375rem] font-semibold focus-visible:outline-ice"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {menuOpen ? "Close" : "Menu"}
          <span aria-hidden="true" className="relative block h-3.5 w-5">
            <span
              className={`absolute left-0 block h-0.5 w-5 bg-white transition-transform duration-200 ${
                menuOpen ? "top-1.5 rotate-45" : "top-0.5"
              }`}
            />
            <span
              className={`absolute left-0 block h-0.5 w-5 bg-white transition-transform duration-200 ${
                menuOpen ? "top-1.5 -rotate-45" : "top-2.5"
              }`}
            />
          </span>
        </button>
      </nav>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto bg-navy border-t border-white/15 shadow-2xl"
        >
          <ul className="shell py-2">
            {navLinks.map(({ href, label }) => (
              <li key={href} className="border-b border-white/12">
                <Link
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={`flex items-center justify-between py-3 font-display text-2xl focus-visible:outline-ice ${
                    isActive(href) ? "text-white" : "text-white/75"
                  }`}
                >
                  {label}
                  {isActive(href) && <span className="h-2 w-8 bg-flag" aria-hidden="true" />}
                </Link>
              </li>
            ))}
            <li className="py-4">
              <AccountButton onNavigate={() => setMenuOpen(false)} />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
