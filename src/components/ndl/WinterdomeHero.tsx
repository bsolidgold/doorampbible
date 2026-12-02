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
  { left: 4, size: 3, duration: 11, delay: 0, drift: 26, distance: 460, opacity: 0.7 },
  { left: 11, size: 2, duration: 15, delay: 3, drift: -18, distance: 500, opacity: 0.5 },
  { left: 19, size: 4, duration: 9, delay: 1, drift: 34, distance: 440, opacity: 0.85 },
  { left: 27, size: 2, duration: 17, delay: 6, drift: -24, distance: 520, opacity: 0.45 },
  { left: 34, size: 3, duration: 12, delay: 2, drift: 20, distance: 470, opacity: 0.7 },
  { left: 42, size: 5, duration: 8, delay: 4, drift: 40, distance: 430, opacity: 0.9 },
  { left: 49, size: 2, duration: 16, delay: 7, drift: -30, distance: 510, opacity: 0.5 },
  { left: 57, size: 3, duration: 13, delay: 1, drift: 22, distance: 480, opacity: 0.65 },
  { left: 64, size: 4, duration: 10, delay: 5, drift: -36, distance: 450, opacity: 0.8 },
  { left: 71, size: 2, duration: 18, delay: 2, drift: 16, distance: 530, opacity: 0.45 },
  { left: 78, size: 3, duration: 12, delay: 8, drift: -20, distance: 470, opacity: 0.7 },
  { left: 85, size: 5, duration: 9, delay: 3, drift: 32, distance: 440, opacity: 0.85 },
  { left: 92, size: 2, duration: 15, delay: 6, drift: -14, distance: 500, opacity: 0.5 },
  { left: 97, size: 3, duration: 11, delay: 9, drift: 28, distance: 460, opacity: 0.65 },
];

export function WinterdomeHero() {
  const [latest, previous] = winterdomes;

  return (
    <section className="winter-sky winter-frost relative overflow-hidden border-y border-sky-200/20">
      <div className="snowfall" aria-hidden="true">
        {FLAKES.map((flake, i) => (
          <span
            key={i}
            style={{
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              ["--snow-drift" as string]: `${flake.drift}px`,
              ["--snow-distance" as string]: `${flake.distance}px`,
              ["--snow-opacity" as string]: flake.opacity,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-5">
            <p className="font-heading text-[11px] font-bold uppercase tracking-[0.35em] text-sky-200">
              The main event
            </p>

            <h2 className="font-heading text-5xl font-black uppercase leading-none tracking-wider text-ndl-text sm:text-6xl">
              The{" "}
              <span className="text-sky-200 drop-shadow-[0_0_18px_rgba(125,211,252,0.55)]">
                Winterdome
              </span>
            </h2>

            <p className="max-w-xl text-base leading-relaxed text-ndl-muted">
              Once a year the league goes out into the cold and settles it on a
              frozen tramp. No season, no standings — one tournament, one
              champion, and whatever the weather is doing that day.
            </p>

            <dl className="flex flex-wrap gap-x-10 gap-y-4">
              {latest && (
                <div>
                  <dt className="font-heading text-[10px] font-bold uppercase tracking-[0.25em] text-sky-200/70">
                    {latest.year} champion
                  </dt>
                  <dd className="mt-1 font-heading text-xl font-black uppercase tracking-wide text-ndl-text">
                    {latest.champion ?? "—"}
                  </dd>
                </div>
              )}
              {previous && (
                <div>
                  <dt className="font-heading text-[10px] font-bold uppercase tracking-[0.25em] text-sky-200/70">
                    {previous.year} champion
                  </dt>
                  <dd className="mt-1 font-heading text-xl font-black uppercase tracking-wide text-ndl-text">
                    {previous.champion ?? "—"}
                  </dd>
                </div>
              )}
              <div>
                <dt className="font-heading text-[10px] font-bold uppercase tracking-[0.25em] text-sky-200/70">
                  Tournaments played
                </dt>
                <dd className="mt-1 font-heading text-xl font-black uppercase tracking-wide text-ndl-text">
                  {winterdomes.length}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/history#winterdome"
                className="rounded bg-sky-200 px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-widest text-ndl-primary transition-opacity hover:opacity-90"
              >
                Every Winterdome
              </Link>
              <a
                href="https://www.youtube.com/@Doorampball"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-sky-200/40 px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-widest text-sky-100 transition-colors hover:border-sky-200 hover:text-white"
              >
                Watch on YouTube
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[15rem] sm:max-w-[20rem]">
            <VideoEmbed
              id={TRAILER_ID}
              title="Winterdome trailer"
              orientation="portrait"
              label="Winterdome trailer"
            />
            <p className="mt-2 text-center text-[10px] font-heading font-semibold uppercase tracking-[0.2em] text-sky-200/60">
              Official trailer
            </p>
          </div>
        </div>
      </div>

      <div className="winter-icicles" aria-hidden="true" />
    </section>
  );
}
