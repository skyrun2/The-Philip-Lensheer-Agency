"use client";

import { useMemo, useState } from "react";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { cn } from "@/utils/cn";
import type { Article } from "../types/article-types";
import { ArticleCard } from "./article-card";

interface ArticleListProps {
  articles: Article[];
}

export function ArticleList({ articles }: ArticleListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(articles.map((article) => article.category).filter(Boolean)),
    );
    return ["All", ...unique];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === "All") {
      return articles;
    }
    return articles.filter(
      (article) =>
        article.category.toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [articles, selectedCategory]);

  return (
    <section className="mx-auto max-w-(--spacing-container) px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
      {/* Compact Editorial Header + Category Filter Strip */}
      <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 md:flex-row md:items-end">
        <EditorialReveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
            Journal · TPLA Field Notes
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight text-ink sm:text-6xl">
            Digital Blog
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-secondary">
            Field notes on software architecture, brand restraint, and applied AI
            from The Philip Agency.
          </p>
        </EditorialReveal>

        <div
          role="tablist"
          aria-label="Filter articles by discipline"
          className="flex flex-wrap items-center gap-1.5"
        >
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-xs tracking-wide transition-colors",
                  isActive
                    ? "bg-ink text-canvas"
                    : "border border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink",
                )}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Column Masonry Grid With Varied Aspect Ratios */}
      <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
        {filteredArticles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}