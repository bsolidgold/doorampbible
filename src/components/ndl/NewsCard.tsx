import Link from "next/link";
import type { NewsArticle } from "@/data/news";
import { ArticleArt } from "@/components/ndl/ArticleArt";

/** A story with its picture on top. */
export function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <Link href={`/news/${article.slug}`} className="group flex flex-col rounded">
      <ArticleArt
        article={article}
        sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[16/10] rounded"
      />
      <p className="mt-4 text-sm font-medium text-ndl-muted">{article.date}</p>
      <h3 className="mt-1 font-display text-2xl leading-[1.08] text-ndl-text group-hover:text-ndl-accent transition-colors">
        {article.title}
      </h3>
      <p className="mt-2 line-clamp-3 leading-relaxed text-ndl-muted">{article.excerpt}</p>
    </Link>
  );
}

/** The same story as a row: small picture, headline, no excerpt. */
export function NewsRow({ article }: { article: NewsArticle }) {
  return (
    <Link
      href={`/news/${article.slug}`}
      className="group grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-4 rounded sm:grid-cols-[10rem_minmax(0,1fr)]"
    >
      <ArticleArt article={article} sizes="160px" className="aspect-[16/11] rounded" />
      <div>
        <p className="text-sm font-medium text-ndl-muted">{article.date}</p>
        <h3 className="mt-0.5 font-display text-xl leading-[1.1] text-ndl-text group-hover:text-ndl-accent transition-colors sm:text-[1.375rem]">
          {article.title}
        </h3>
      </div>
    </Link>
  );
}
