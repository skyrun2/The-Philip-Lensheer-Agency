import Link from "next/link";
import { cn } from "@/utils/cn";
import type { Article } from "../types/article-types";

interface ArticleCardProps {
  article: Article;
}

const ASPECT_CLASS_BY_RATIO: Record<Article["aspectRatio"], string> = {
  tall: "aspect-[3/4]",
  wide: "aspect-[16/10]",
  square: "aspect-[1/1]",
};

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link
      href={`/digital-blog/${article.slug}`}
      className="group mb-7 block break-inside-avoid focus:outline-none"
    >
      {/* Rounded Editorial Cover Thumbnail */}
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border border-border bg-surface-elevated",
          ASPECT_CLASS_BY_RATIO[article.aspectRatio],
        )}
      >
        <img
          src={article.coverImageUrl}
          alt={article.title}
          loading="lazy"
          className="h-full w-full object-cover grayscale transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
        />

        {/* Subtle Hover Veil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/10"
        />
      </div>

      {/* Compact Two-Line Title & Excerpt Below Card */}
      <div className="mt-2.5 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-sans text-sm font-medium leading-snug tracking-tight text-ink transition-opacity duration-200 group-hover:opacity-80">
            {article.title}
          </h2>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            {article.readingTimeMinutes}m
          </span>
        </div>

        <p className="mt-0.5 line-clamp-2 font-sans text-xs leading-relaxed text-ink-muted">
          {article.excerpt}
        </p>
      </div>
    </Link>
  );
}