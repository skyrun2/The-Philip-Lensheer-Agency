export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  readingTimeMinutes: number;
  excerpt: string;
  bodyParagraphs: string[];
}