import Image from "next/image";
import Link from "next/link";
import { VideoEmbed } from "@/components/ndl/VideoEmbed";
import { winterdomes } from "@/data/winterdomes";

/** The trailer on the league's channel. */
const TRAILER_ID = "0YQYUNWhamk";

/**
 * Snowflakes, laid out here rather than at random so the server and the
 * browser draw the same ones and the markup does not disagree with itself.
 */
const FLAKES = [
  { left: 4, size: 3, duration: 11, delay: 0, drift: 26, distance: 660, opacity: 0.7 },
  { left: 11, size: 2, duration: 15, delay: 3, drift: -18, distance: 700, opacity: 0.5 },
  { left: 19, size: 4, duration: 9, delay: 1, drift: 34, distance: 640, opacity: 0.85 },
  { left: 27, size: 2, duration: 17, delay: 6, drift: -24, distance: 720, opacity: 0.45 },
  { left: 34, size: 3, duration: 12, delay: 2, drift: 20, distance: 670, opacity: 0.7 },
  { left: 42, size: 5, duration: 8, delay: 4, drift: 40, distance: 630, opacity: 0.9 },
  { left: 49, size: 2, duration: 16, delay: 7, drift: -30, distance: 710, opacity: 0.5 },
  { left: 57, size: 3, duration: 13, delay: 1, drift: 22, distance: 680, opacity: 0.65 },
  { left: 64, size: 4, duration: 10, delay: 5, drift: -36, distance: 650, opacity: 0.8 },
  { left: 71, size: 2, duration: 18, delay: 2, drift: 16, distance: 730, opacity: 0.45 },
  { left: 78, size: 3, duration: 12, delay: 8, drift: -20, distance: 670, opacity: 0.7 },
  { left: 85, size: 5, duration: 9, delay: 3, drift: 32, distance: 640, opacity: 0.85 },
  { left: 92, size: 2, duration: 15, delay: 6, drift: -14, distance: 700, opacity: 0.5 },
  { left: 97, size: 3, duration: 11, delay: 9, drift: 28, distance: 660, opacity: 0.65 },
];

export function WinterdomeHero() {
  const champions = winterdomes.slice(0, 2);

  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {/* Jack Baker out on the ice, fading into the navy the words sit on. */}
      <div className="relative aspect-[5/4] w-full sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[70%]">
        <Image
          src="/images/news/winterdome-baker-chair.jpg"
          alt="Jack Baker on the frozen tramp at the Winterdome, with snow on the mountains behind"
          fill
          priority
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="object-cover object-[45%_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/10 to-transparent lg:bg-gradient-to-r lg:from-navy lg:from-[4%] lg:via-navy/50 lg:via-[38%] lg:to-navy/0" />
      </div>

      <div className="snowfall" aria-hidden="true">
        {FLAKES.map((flake, i) => (
          <span
            key={i}
            style={{
              left: `${flake.left}%`,
              width: flake.size + 1,
              height: flake.size + 1,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              ["--snow-drift" as string]: `${flake.drift}px`,
              ["--snow-distance" as string]: `${flake.distance}px`,
              ["--snow-opacity" as string]: flake.opacity,
            }}
          />
        ))}
      </div>

      <div className="shell relative -mt-28 pb-24 sm:-mt-40 sm:pb-32 lg:mt-0 lg:pb-36 lg:pt-16">
        <div className="grid items-end gap-10 md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="max-w-xl">
            <h2 className="font-display text-[clamp(3.75rem,9vw,8rem)] leading-[0.86] tracking-[-0.025em]">
              The
              <br />
              Winterdome
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-white/90 sm:text-xl">
              Once a year the league goes out into the cold and settles it on a frozen tramp. No
              season, no standings — one tournament, one champion, and whatever the weather is doing
              that day.
            </p>

            <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4">
              {champions.map((dome) => (
                <div key={dome.year}>
                  <dt className="text-white/75">{dome.year} champion</dt>
                  <dd className="font-display text-2xl leading-tight">{dome.champion ?? "—"}</dd>
                </div>
              ))}
              <div>
                <dt className="text-white/75">Tournaments played</dt>
                <dd className="font-display text-2xl leading-tight">{winterdomes.length}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/history#winterdome"
                className="inline-flex h-12 items-center rounded bg-flag px-6 font-semibold transition-colors hover:bg-flag-dark focus-visible:outline-ice"
              >
                Every Winterdome
              </Link>
              <a
                href="https://www.youtube.com/@Doorampball"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center rounded border border-white/60 bg-navy/40 px-6 font-semibold transition-colors hover:bg-white hover:text-navy focus-visible:outline-ice"
              >
                Watch on YouTube
              </a>
            </div>
          </div>

          <div className="w-full max-md:max-w-md">
            <div className="overflow-hidden rounded border-4 border-white bg-white">
              <VideoEmbed
                id={TRAILER_ID}
                title="the official Winterdome trailer"
                orientation="portrait"
                label="Official Winterdome trailer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* The snow the rest of the page is written on. */}
      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-14 w-full sm:h-24"
        aria-hidden="true"
      >
        <path fill="#bfe4f8" d="M0 62C170 18 330 20 540 52S930 92 1130 48 1370 20 1440 34V110H0Z" />
        <path fill="#fff" d="M0 84C210 40 390 50 610 74S1010 100 1200 66 1390 50 1440 58V110H0Z" />
      </svg>
    </section>
  );
}
