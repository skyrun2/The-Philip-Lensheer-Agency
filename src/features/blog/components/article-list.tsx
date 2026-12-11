import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { SectionHeader } from "@/components/shared/section-header";
import type { Article } from "../types/article-types";
import { ArticleCard } from "./article-card";

interface ArticleListProps {
  articles: Article[];
}

export function ArticleList({ articles }: ArticleListProps) {
  return (
    <section className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12">
      <EditorialReveal>
        <h1 className="max-w-4xl text-5xl font-medium tracking-tight text-ink sm:text-7xl">
          Digital Blog
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-secondary">
          Field notes on software architecture, brand restraint, and applied AI
          from The Philip Agency.
        </p>
      </EditorialReveal>

      <div className="mt-24">
        <SectionHeader
          eyebrow="Journal"
          title="News & Articles"
          description="Published directly from our custom CMS."
        />

        <div>
          {articles.map((article, index) => (
            <EditorialReveal key={article.id} delaySeconds={index * 0.06}>
              <ArticleCard article={article} />
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  );
}