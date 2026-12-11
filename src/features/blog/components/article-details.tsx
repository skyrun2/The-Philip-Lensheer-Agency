import Link from "next/link";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { formatEditorialDate } from "@/utils/format-date";
import type { Article } from "../types/article-types";

interface ArticleDetailsProps {
  article: Article;
}

export function ArticleDetails({ article }: ArticleDetailsProps) {
  return (
    <article className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
      <EditorialReveal>
        <Link
          href="/digital-blog"
          className="font-mono text-xs uppercase tracking-widest text-ink-muted hover:text-ink"
        >
          ← Back to Digital Blog
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-widest text-ink-muted">
          <span>{article.category}</span>
          <span>·</span>
          <span>{formatEditorialDate(article.publishedAt)}</span>
          <span>·</span>
          <span>{article.readingTimeMinutes} min read</span>
        </div>

        <h1 className="mt-4 max-w-4xl text-4xl font-medium tracking-tight text-ink sm:text-6xl">
          {article.title}
        </h1>
        <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-secondary">
          {article.excerpt}
        </p>
      </EditorialReveal>

      <div className="mt-16 max-w-3xl space-y-8 border-t border-border pt-14">
        {article.bodyParagraphs.map((paragraph, index) => (
          <p
            key={index}
            className="text-lg leading-relaxed text-ink-secondary"
          >
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}