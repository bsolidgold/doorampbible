import Image from "next/image";
import Link from "next/link";
import { DomeLines } from "@/components/ndl/DomeLines";

const columns: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "The league",
    links: [
      { href: "/news", label: "News" },
      { href: "/standings", label: "Standings" },
      { href: "/schedule", label: "Schedule" },
      { href: "/stats", label: "Player stats" },
      { href: "/leaders", label: "Leaders and records" },
    ],
  },
  {
    title: "The sport",
    links: [
      { href: "/rules", label: "Rulebook" },
      { href: "/history", label: "History" },
      { href: "/history#winterdome", label: "The Winterdome" },
      { href: "/ask", label: "Ask Dooramp AI" },
    ],
  },
  {
    title: "Play",
    links: [
      { href: "/games", label: "All games" },
      { href: "/games/dooramp-95", label: "Dooramp ’95" },
      { href: "/games/packs", label: "Player packs" },
      { href: "/account", label: "Your account" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy-deep text-white">
      <DomeLines className="pointer-events-none absolute -bottom-10 -right-16 w-[34rem] max-w-none text-white/[0.07]" />

      <div className="shell relative py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.3fr_2fr]">
          <div>
            <div className="flex items-center gap-4">
              <Image src="/logos/dooSilhouette.png" alt="" width={64} height={64} className="h-16 w-16" />
              <p className="font-display text-3xl leading-[0.95]">
                National
                <br />
                Dooramp League
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://www.youtube.com/@Doorampball"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded bg-flag px-5 font-semibold transition-colors hover:bg-flag-dark focus-visible:outline-ice"
              >
                YouTube
              </a>
              <a
                href="https://discord.gg/YNectrQTT"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded border border-white/40 px-5 font-semibold transition-colors hover:bg-white hover:text-navy focus-visible:outline-ice"
              >
                Discord
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="font-semibold text-white/60">{column.title}</h2>
                <ul className="mt-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-block py-1.5 font-medium underline-offset-4 hover:underline focus-visible:outline-ice"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pt-6 text-[0.9375rem]">
          <div className="flex items-center gap-3">
            <Image
              src="/images/bret-gold.jpg"
              alt="Bret Gold"
              width={48}
              height={48}
              className="h-12 w-12 rounded-full object-cover"
            />
            <p>
              Funded by <span className="font-semibold">Bret Gold</span>
            </p>
          </div>
          <p className="text-white/65">&copy; NDL &mdash; National Dooramp League</p>
        </div>
      </div>
    </footer>
  );
}
