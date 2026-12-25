import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { MoreNews } from "@/components/ndl/MoreNews";

interface ArticleLayoutProps {
  title: string;
  date: string;
  image?: string;
  imageAlt?: string;
  backHref?: string;
  backLabel?: string;
  children: ReactNode;
}

export function ArticleLayout({
  title,
  date,
  image,
  imageAlt,
  backHref = "/news",
  backLabel = "All news",
  children,
}: ArticleLayoutProps) {
  return (
    <>
      <div className="mx-auto max-w-3xl px-[max(1rem,4vw)] py-10 sm:py-14">
        <Link
          href={backHref}
          className="font-semibold text-ndl-muted underline-offset-4 hover:text-ndl-text hover:underline"
        >
          {backLabel}
        </Link>

        <header className="mt-6">
          <h1 className="font-display text-4xl leading-[1.02] text-ndl-text sm:text-6xl">
            {title}
          </h1>
          <p className="mt-4 font-medium text-ndl-muted">{date}</p>
          {image && (
            <Image
              src={image}
              alt={imageAlt ?? title}
              width={1200}
              height={800}
              priority
              sizes="(min-width: 768px) 720px, 100vw"
              className="mt-8 w-full rounded object-cover"
            />
          )}
        </header>

        <article className="article-body mt-8 space-y-5">{children}</article>
      </div>
      <MoreNews />
    </>
  );
}
