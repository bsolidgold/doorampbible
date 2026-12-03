"use client";

import dynamic from "next/dynamic";

/**
 * The games keep their progress in localStorage and read it in a lazy state
 * initializer, which only works if there is no server render to mismatch. So
 * each one is loaded on the client alone, behind a placeholder of the same
 * rough height to keep the page from jumping.
 */

function Loading({ height }: { height: number }) {
  return (
    <div
      className="w-full rounded-lg border border-ndl-surface bg-ndl-secondary/40 animate-pulse"
      style={{ height }}
    />
  );
}

export const WordleLoader = dynamic(
  () => import("./DoorampWordle").then((module) => module.DoorampWordle),
  { ssr: false, loading: () => <Loading height={520} /> },
);

export const KrillionLoader = dynamic(
  () => import("./DoorampKrillion").then((module) => module.DoorampKrillion),
  { ssr: false, loading: () => <Loading height={320} /> },
);

export const OnlineLoader = dynamic(
  () => import("./DoorampOnline").then((module) => module.DoorampOnline),
  { ssr: false, loading: () => <Loading height={320} /> },
);

export const DuelLoader = dynamic(
  () => import("./DoorampDuel").then((module) => module.DoorampDuel),
  { ssr: false, loading: () => <Loading height={420} /> },
);

export const PackShopLoader = dynamic(
  () => import("./PackShop").then((module) => module.PackShop),
  { ssr: false, loading: () => <Loading height={360} /> },
);

export const Series1OpenerLoader = dynamic(
  () => import("./Series1Opener").then((module) => module.Series1Opener),
  { ssr: false, loading: () => <Loading height={420} /> },
);

export const Series1CollectionLoader = dynamic(
  () => import("./Series1Collection").then((module) => module.Series1Collection),
  { ssr: false, loading: () => <Loading height={520} /> },
);

export const MarketLoader = dynamic(
  () => import("./Market").then((module) => module.Market),
  { ssr: false, loading: () => <Loading height={520} /> },
);

export const CollectionLoader = dynamic(
  () => import("./Collection").then((module) => module.Collection),
  { ssr: false, loading: () => <Loading height={520} /> },
);

export const DooBalanceLoader = dynamic(
  () => import("./DooBalance").then((module) => module.DooBalance),
  { ssr: false, loading: () => <div className="h-10 w-40 rounded-full bg-ndl-secondary/40 animate-pulse" /> },
);

export const MysteryLoader = dynamic(
  () => import("./DoorampMystery").then((module) => module.DoorampMystery),
  { ssr: false, loading: () => <Loading height={420} /> },
);
