import type { Metadata } from "next";
import { ArticleList, getArticles } from "@/features/blog";

export const metadata: Metadata = {
  title: "Digital Blog",
  description: "News, essays, and technical notes from The Philip Agency.",
};

export default async function DigitalBlogPage() {
  const articles = await getArticles();
  return <ArticleList articles={articles} />;
}