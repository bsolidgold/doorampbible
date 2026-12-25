import { Barlow_Condensed } from "next/font/google";

/** The condensed face the cards and scoreboards were drawn with. */
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-heading-var",
});

export default function GamesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${barlowCondensed.variable} dark arcade text-ndl-text pb-16`}>{children}</div>
  );
}
