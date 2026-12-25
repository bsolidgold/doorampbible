"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

/**
 * Sits at the right-hand end of the navbar. Deliberately quiet while the
 * session is still loading so the header does not jump about on every page
 * load.
 */
export function AccountButton({ onNavigate }: { onNavigate?: () => void }) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span className="block h-8 w-8 rounded-full bg-white/20" />;
  }

  const user = session?.user;

  if (!user) {
    return (
      <Link
        href="/account"
        onClick={onNavigate}
        className="inline-flex h-10 items-center rounded border border-white/40 px-4 text-[0.9375rem] font-semibold text-white whitespace-nowrap transition-colors hover:bg-white hover:text-navy focus-visible:outline-ice"
      >
        Sign in
      </Link>
    );
  }

  const initial = (user.name ?? "D").trim().charAt(0).toUpperCase();

  return (
    <Link
      href="/account"
      onClick={onNavigate}
      title={user.name ?? "Your account"}
      className="flex items-center gap-2 group"
    >
      {user.image ? (
        // Avatars come from Discord/Google CDNs, so a plain img avoids having
        // to allowlist every possible remote host in the Next image config.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt=""
          width={32}
          height={32}
          className="h-8 w-8 rounded-full object-cover border-2 border-white/50 group-hover:border-white transition-colors"
        />
      ) : (
        <span className="h-8 w-8 rounded-full grid place-items-center bg-flag text-white font-bold text-sm border-2 border-white/50 group-hover:border-white transition-colors">
          {initial}
        </span>
      )}
      <span className="max-w-[9rem] truncate text-[0.9375rem] font-semibold text-white/80 group-hover:text-white transition-colors">
        {user.name}
      </span>
    </Link>
  );
}
