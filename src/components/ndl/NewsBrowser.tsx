"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { newsArticles, type NewsArticle } from "@/data/news";
import { teams } from "@/data/teams";
import { NewsCard, NewsRow } from "@/components/ndl/NewsCard";
import { LeadStory } from "@/components/ndl/LeadStory";

const topics: { label: string; match: RegExp }[] = [
  ...teams.map(({ name, match }) => ({ label: name, match })),
  { label: "Winterdome", match: /winterdome/i },
  { label: "All-Star Game", match: /all-star/i },
];

const textOf = (article: NewsArticle) => `${article.title} ${article.excerpt}`;

/** Cards where there is room for them, rows on a phone. */
function StoryList({ articles }: { articles: NewsArticle[] }) {
  return (
    <>
      <div className="space-y-6 sm:hidden">
        {articles.map((article) => (
          <NewsRow key={article.slug} article={article} />
        ))}
      </div>
      <div className="hidden gap-x-8 gap-y-12 sm:grid sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <NewsCard key={article.slug} article={article} />
        ))}
      </div>
    </>
  );
}

export function NewsBrowser() {
  const [topic, setTopic] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const match = topics.find(({ label }) => label === topic)?.match;
  const q = query.trim().toLowerCase();
  const shown = newsArticles.filter(
    (article) =>
      (!match || match.test(textOf(article))) &&
      (!q || `${textOf(article)} ${article.date}`.toLowerCase().includes(q)),
  );
  const filtering = Boolean(match || q);
  const [lead, ...rest] = shown;

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter stories">
          {[null, ...topics.map(({ label }) => label)].map((label) => (
            <button
              key={label ?? "all"}
              type="button"
              aria-pressed={topic === label}
              onClick={() => setTopic(label)}
              className={`h-11 rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors ${
                topic === label
                  ? "border-navy bg-navy text-white"
                  : "border-ndl-surface bg-white text-ndl-text hover:border-navy"
              }`}
            >
              {label ?? "All stories"}
            </button>
          ))}
        </div>
        <label className="relative block lg:w-72 lg:flex-shrink-0">
          <span className="sr-only">Search the news</span>
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ndl-muted"
          />
          <input
            type="search"
            id="news-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the news"
            className="h-11 w-full rounded border border-input bg-white pl-10 pr-3 text-base placeholder:text-ndl-muted"
          />
        </label>
      </div>

      <p aria-live="polite" className={filtering ? "mt-6 font-medium text-ndl-muted" : "sr-only"}>
        {shown.length} {shown.length === 1 ? "story" : "stories"}
      </p>

      {shown.length === 0 ? (
        <p className="mt-6 text-lg">No stories match that. Try a player’s last name or a team.</p>
      ) : filtering ? (
        <div className="mt-6">
          <StoryList articles={shown} />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-x-8 gap-y-12 lg:grid-cols-[2fr_1fr]">
            <LeadStory article={lead} />
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-1">
              {rest.slice(0, 2).map((article) => (
                <NewsCard key={article.slug} article={article} />
              ))}
            </div>
          </div>
          <div className="mt-10 border-t border-ndl-surface pt-10 sm:mt-12 sm:pt-12">
            <StoryList articles={rest.slice(2)} />
          </div>
        </>
      )}
    </>
  );
}
