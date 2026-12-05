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
    return <span className="block h-8 w-8 rounded-full bg-ndl-surface/60 animate-pulse" />;
  }

  const user = session?.user;

  if (!user) {
    return (
      <Link
        href="/account"
        onClick={onNavigate}
        className="px-3 py-1.5 rounded font-heading font-bold text-[11px] uppercase tracking-widest border border-ndl-surface text-ndl-muted hover:border-ndl-accent hover:text-ndl-accent transition-colors"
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
          className="h-8 w-8 rounded-full object-cover border border-ndl-surface group-hover:border-ndl-accent transition-colors"
        />
      ) : (
        <span className="h-8 w-8 rounded-full grid place-items-center bg-ndl-surface text-ndl-text font-heading font-bold text-xs border border-ndl-surface group-hover:border-ndl-accent transition-colors">
          {initial}
        </span>
      )}
      <span className="hidden lg:block max-w-[9rem] truncate text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted group-hover:text-ndl-text transition-colors">
        {user.name}
      </span>
    </Link>
  );
}
