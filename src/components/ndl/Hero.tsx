import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section className="hero-mesh relative overflow-hidden py-16 sm:py-24 px-4">
      {/* Decorative grid overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Accent wash behind the title */}
      <div
        className="absolute inset-x-0 top-0 h-2/3 pointer-events-none"
        style={{
          background:
            "radial-gradient(60% 70% at 50% 0%, rgba(220,38,38,0.18) 0%, rgba(220,38,38,0) 70%)",
        }}
      />

      <div className="relative max-w-4xl mx-auto flex flex-col items-center text-center gap-6">
        {/* Pulse ring behind logo */}
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-ndl-accent/10 pulse-ring scale-150" />
          <Image
            src="/logos/dooSilhouette.png"
            alt="NDL Logo"
            width={92}
            height={92}
            className="relative drop-shadow-[0_0_20px_rgba(220,38,38,0.4)]"
            priority
          />
        </div>

        <div>
          <p className="text-[11px] sm:text-xs font-heading font-bold uppercase tracking-[0.35em] text-ndl-gold">
            National Dooramp League
          </p>
          <h1 className="mt-3 font-heading font-black text-5xl sm:text-7xl uppercase tracking-widest text-ndl-text leading-none text-balance">
            The{" "}
            <span className="text-ndl-accent drop-shadow-[0_0_12px_rgba(220,38,38,0.5)]">
              Dooramp
            </span>{" "}
            Bible
          </h1>
          <p className="mt-5 text-ndl-muted text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            A sport played on a trampoline, with a real rulebook, a draft and a
            season. News, stats, rules and history — all of it lives here.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/ask"
            className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            Ask Dooramp AI
          </Link>
          <Link
            href="/rules"
            className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
          >
            Read the Rulebook
          </Link>
          <Link
            href="/standings"
            className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
          >
            Standings
          </Link>
        </div>
      </div>
    </section>
  );
}
