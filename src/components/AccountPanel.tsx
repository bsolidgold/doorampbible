"use client";

import { useEffect, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";

type Status = {
  ready: boolean;
  providers: ("discord" | "google")[];
  database: boolean;
};

type Profile = {
  id: string;
  provider: string;
  displayName: string;
  createdAt: string;
  lastSeenAt: string;
} | null;

const PROVIDER_LABEL: Record<string, string> = {
  discord: "Discord",
  google: "Google",
};

export function AccountPanel() {
  const { data: session, status: sessionStatus } = useSession();
  const [status, setStatus] = useState<Status | null>(null);
  const [profile, setProfile] = useState<Profile>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/account/status")
      .then((r) => r.json())
      .then((d: Status) => live && setStatus(d))
      .catch(() => live && setStatus({ ready: false, providers: [], database: false }));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    let live = true;
    fetch("/api/account/me")
      .then((r) => r.json())
      .then((d: { user: Profile }) => live && setProfile(d.user))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [session]);

  if (sessionStatus === "loading" || status === null) {
    return <div className="h-40 rounded bg-ndl-secondary/60 animate-pulse" />;
  }

  // Nothing is wired up yet — say so plainly rather than showing dead buttons.
  if (!status.ready) {
    return (
      <div className="rounded border border-ndl-surface bg-ndl-secondary/60 p-6">
        <h2 className="font-heading font-bold uppercase tracking-widest text-ndl-text">
          Accounts aren&apos;t switched on yet
        </h2>
        <p className="mt-3 text-sm text-ndl-muted leading-relaxed">
          Sign-in is built and waiting on its keys. Once the league adds them,
          this page will let you sign in with Discord or Google.
        </p>
      </div>
    );
  }

  const user = session?.user;

  if (!user) {
    return (
      <div className="rounded border border-ndl-surface bg-ndl-secondary/60 p-6">
        <h2 className="font-heading font-bold uppercase tracking-widest text-ndl-text">
          Sign in
        </h2>
        <p className="mt-3 text-sm text-ndl-muted leading-relaxed">
          Claim your name in the league. Pick whichever you already use.
        </p>
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          {status.providers.map((p) => (
            <button
              key={p}
              onClick={() => signIn(p, { callbackUrl: "/account" })}
              className={`px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest transition-opacity hover:opacity-90 ${
                p === "discord"
                  ? "bg-[#5865F2] text-white"
                  : "bg-white text-[#1f1f1f]"
              }`}
            >
              Continue with {PROVIDER_LABEL[p]}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded border border-ndl-surface bg-ndl-secondary/60 p-6 flex items-center gap-4">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt=""
            width={64}
            height={64}
            className="h-16 w-16 rounded-full object-cover border border-ndl-surface"
          />
        ) : (
          <span className="h-16 w-16 rounded-full grid place-items-center bg-ndl-surface font-heading font-bold text-xl">
            {(user.name ?? "D").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-heading font-black text-2xl uppercase tracking-wide text-ndl-text truncate">
            {user.name}
          </p>
          <p className="text-xs text-ndl-muted uppercase tracking-widest font-heading">
            Signed in with {PROVIDER_LABEL[user.provider ?? ""] ?? "an account"}
            {profile
              ? ` · joined ${new Date(profile.createdAt).toLocaleDateString()}`
              : ""}
          </p>
        </div>
      </div>

      <div className="rounded border border-ndl-surface bg-ndl-secondary/60 p-6">
        <h2 className="font-heading font-bold uppercase tracking-widest text-ndl-text text-sm">
          What your account does right now
        </h2>
        <p className="mt-3 text-sm text-ndl-muted leading-relaxed">
          For now an account is just your name in the league — it proves who you
          are and nothing more. Your Doo Dollars, packs and card collections are
          still stored in this browser only, and they have not been moved onto
          your account. Clearing your browser data still clears them, and
          signing in on your phone won&apos;t show your cards from your laptop.
        </p>
        <p className="mt-3 text-sm text-ndl-muted leading-relaxed">
          Moving collections onto accounts is the next step, and it&apos;s a
          deliberate one: once cards live on the server, serial numbers can be
          real and trading can actually work.
        </p>
      </div>

      <button
        onClick={() => signOut({ callbackUrl: "/account" })}
        className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-muted hover:border-ndl-accent hover:text-ndl-accent transition-colors"
      >
        Sign out
      </button>
    </div>
  );
}
