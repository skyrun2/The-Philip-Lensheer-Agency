import { fetchCmsArticles, type CmsArticlePayload } from "@/features/cms";
import type { Article } from "../types/article-types";

function mapCmsArticle(payload: CmsArticlePayload): Article {
  return {
    id: payload.id,
    slug: payload.slug,
    title: payload.title,
    category: payload.category,
    publishedAt: payload.published_at,
    readingTimeMinutes: payload.reading_time_minutes,
    excerpt: payload.excerpt,
    coverImageUrl: payload.cover_image_url,
    aspectRatio: payload.aspect_ratio ?? "wide",
    bodyParagraphs: payload.body_paragraphs,
  };
}

export async function getArticles(): Promise<Article[]> {
  const payloads = await fetchCmsArticles();
  return payloads.map(mapCmsArticle);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const articles = await getArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}