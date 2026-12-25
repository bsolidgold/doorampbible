import Link from "next/link";
import type { NewsArticle } from "@/data/news";
import { ArticleArt } from "@/components/ndl/ArticleArt";

/** The biggest story on a page. */
export function LeadStory({ article }: { article: NewsArticle }) {
  return (
    <Link href={`/news/${article.slug}`} className="group block rounded">
      <ArticleArt
        article={article}
        sizes="(min-width: 1024px) 760px, 100vw"
        priority
        className="aspect-[16/10] rounded"
      />
      <p className="mt-4 font-medium text-ndl-muted">{article.date}</p>
      <h3 className="mt-1 font-display text-3xl leading-[1.04] text-ndl-text group-hover:text-ndl-accent transition-colors sm:text-[2.75rem]">
        {article.title}
      </h3>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ndl-muted">{article.excerpt}</p>
    </Link>
  );
}
