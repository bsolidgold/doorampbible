import type { Metadata } from "next";
import Image from "next/image";
import { ArticleLayout } from "@/components/ndl/ArticleLayout";

export const metadata: Metadata = {
  title: "Breaking: Zachary Armijo Tears MCL in Auto Shop — NDL",
  description:
    "Zachary Armijo tore his MCL playing basketball in auto shop, one day before the BDT's open their playoff series against the River Kings.",
};

export default function ArmijoMCLPage() {
  return (
    <ArticleLayout
      title="Breaking: Armijo Tears MCL in Auto Shop, One Day Before the Playoffs"
      date="December 12, 2026"
    >
      <p className="text-ndl-accent font-heading font-bold uppercase tracking-widest text-xs">
        Breaking
      </p>

      <p>
        <strong className="text-ndl-text">Zachary Armijo</strong> has torn his
        MCL, the NDL has learned, and will not take the floor when the{" "}
        <strong className="text-ndl-text">BDT&apos;s</strong> open their playoff
        series against the{" "}
        <strong className="text-ndl-text">River Kings</strong> tomorrow. He was
        not injured on a tramp. He was injured in auto shop.
      </p>

      <p>
        Armijo was playing pickup basketball during the period alongside{" "}
        <strong className="text-ndl-text">Jackson Taylor</strong>, a basketball
        player at Murray High. Accounts of the sequence vary. What is not in
        dispute is that Armijo&apos;s knee gave out, that he did not get up on
        his own, and that the medial collateral ligament is torn.
      </p>

      {/* Portrait photo, so it is sized by width and centred rather than
          cropped into a wide band. */}
      <figure className="my-8">
        <Image
          src="/images/news/armijo-mcl-brace.jpg"
          alt="Zachary Armijo's braced knee"
          width={1080}
          height={1440}
          className="mx-auto w-full max-w-sm h-auto rounded-lg border border-ndl-surface"
        />
        <figcaption className="mt-3 text-center text-xs text-ndl-muted">
          Armijo&apos;s knee, braced, the evening of the injury.
        </figcaption>
      </figure>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        The Timing
      </h2>
      <p>
        The BDT&apos;s begin their series against the River Kings tomorrow.
        There is no version of this where Armijo plays in it. An MCL tear takes weeks at the low end, and
        the knee is the one joint a dooramper cannot work around — every bounce
        loads it, every landing tests it, and bobbling means landing over and
        over again on a surface built to throw you back up. A player who cannot
        trust a knee cannot keep a live ball.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        What the BDT&apos;s Lose
      </h2>
      <p>
        Armijo signed midseason and had played exactly one game in NDL colours
        before this — against the River Kings, the same side he was due to face
        tomorrow. The numbers are slim: 2 points on 11 attempts, an assist, 3
        blocks. The roster spot matters more than the box score. David Anderegg
        takes a short bench into a series that was already going to ask a great
        deal of it, against a River Kings team that has seen the BDT&apos;s
        twice already this season.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        No Rule Covers It
      </h2>
      <p>
        Injuries sustained away from the court sit outside the rulebook
        entirely. There is no injured list, no replacement signing window, and
        no relief for a team that loses a player the day before a series. The
        BDT&apos;s play the series they are given, one man lighter.
      </p>

      <p>
        Armijo has not issued a statement. No timeline has been set for his
        return.
      </p>
    </ArticleLayout>
  );
}
