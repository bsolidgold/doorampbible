"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { onWalletChange, readWallet } from "@/lib/games/wallet";

/**
 * The Doo Dollar balance. Reads straight from browser storage, so it is only
 * rendered on the client and refreshes whenever the wallet changes.
 */
export function DooBalance({ asLink = true }: { asLink?: boolean }) {
  const [balance, setBalance] = useState<number>(() => readWallet().balance);

  useEffect(() => {
    return onWalletChange(() => setBalance(readWallet().balance));
  }, []);

  const inner = (
    <>
      <span className="font-heading font-black text-ndl-gold">Ð{balance.toLocaleString()}</span>
      <span className="text-[10px] font-heading font-bold uppercase tracking-[0.2em] text-ndl-muted">
        Doo Dollars
      </span>
    </>
  );

  const className =
    "inline-flex items-center gap-2 rounded-full border border-ndl-surface bg-ndl-secondary px-4 py-2";

  if (!asLink) return <div className={className}>{inner}</div>;

  return (
    <Link href="/games/packs" className={`${className} hover:border-ndl-gold transition-colors`}>
      {inner}
    </Link>
  );
}

/** A small "+Ð40" flash the games show when they pay out. */
export function DooAward({ amount, reason }: { amount: number; reason?: string }) {
  if (amount <= 0) return null;
  return (
    <p className="text-sm font-heading font-bold uppercase tracking-widest text-ndl-gold">
      +Ð{amount} Doo Dollars
      {reason && <span className="text-ndl-muted font-normal normal-case tracking-normal"> · {reason}</span>}
    </p>
  );
}
