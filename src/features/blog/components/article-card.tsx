import Link from "next/link";
import { formatEditorialDate } from "@/utils/format-date";
import type { Article } from "../types/article-types";

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link
      href={`/digital-blog/${article.slug}`}
      className="group block border-b border-border px-4 py-10 transition-colors hover:bg-surface/60"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-baseline">
        <div className="lg:col-span-3">
          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            {formatEditorialDate(article.publishedAt)}
          </span>
        </div>

        <div className="lg:col-span-7">
          <span className="font-mono text-xs text-ink-muted">
            {article.category} · {article.readingTimeMinutes} min read
          </span>
          <h2 className="mt-2 text-2xl font-medium tracking-tight text-ink transition-transform duration-300 group-hover:translate-x-1 sm:text-3xl">
            {article.title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {article.excerpt}
          </p>
        </div>

        <div className="lg:col-span-2 lg:text-right">
          <span className="font-mono text-xs uppercase tracking-widest text-ink">
            Read →
          </span>
        </div>
      </div>
    </Link>
  );
}