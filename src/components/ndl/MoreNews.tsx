"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { newsArticles } from "@/data/news";
import { NewsCard } from "@/components/ndl/NewsCard";

/** Three stories to go on to, starting with the ones published just before. */
export function MoreNews() {
  const slug = usePathname().split("/").pop();
  const at = newsArticles.findIndex((article) => article.slug === slug);
  const others = newsArticles.filter((article) => article.slug !== slug);
  const start = Math.min(Math.max(at, 0), Math.max(others.length - 3, 0));

  return (
    <aside className="border-t border-ndl-surface bg-snow">
      <div className="shell py-12 sm:py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl leading-none">More news</h2>
          <Link href="/news" className="font-semibold text-ndl-accent hover:underline">
            All news
          </Link>
        </div>
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {others.slice(start, start + 3).map((article) => (
            <NewsCard key={article.slug} article={article} />
          ))}
        </div>
      </div>
    </aside>
  );
}
