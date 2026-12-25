import type { Metadata } from "next";
import { NewsBrowser } from "@/components/ndl/NewsBrowser";
import { PageHeader } from "@/components/ndl/PageHeader";

export const metadata: Metadata = {
  title: "News — NDL",
  description: "Every story from the National Dooramp League: recaps, signings, awards and trouble.",
};

export default function NewsPage() {
  return (
    <>
      <PageHeader
        title="League news"
        intro="Recaps, signings, awards and trouble, newest first."
      />
      <div className="shell py-10 sm:py-14">
        <NewsBrowser />
      </div>
    </>
  );
}
