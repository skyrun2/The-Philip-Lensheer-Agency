export type ArticleCardAspectRatio = "tall" | "wide" | "square";

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  readingTimeMinutes: number;
  excerpt: string;
  coverImageUrl: string;
  aspectRatio: ArticleCardAspectRatio;
  bodyParagraphs: string[];
}