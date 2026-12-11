"use client";

import { useQuery } from "@tanstack/react-query";
import { getArticles, getArticleBySlug } from "@/features/blog";

export function useArticles() {
  return useQuery({
    queryKey: ["articles"],
    queryFn: getArticles,
  });
}

export function useArticle(slug: string) {
  return useQuery({
    queryKey: ["article", slug],
    queryFn: () => getArticleBySlug(slug),
    enabled: Boolean(slug),
  });
}