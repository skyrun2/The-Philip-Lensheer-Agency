export const WORK_SUB_SERVICE_FILTERS = [
  "All",
  "Flagship Websites",
  "Zero-to-One MVPs",
  "E-Commerce Storefronts",
  "Mobile Applications",
  "Performance Review & SEO",
  "Brand Identity Systems",
  "Notable Figure Identity",
  "Social Media Direction",
  "Domain-Grounded Chatbots",
  "AI Systems in Sites",
  "AI-Generated Content Pipelines",
] as const;

export type WorkSubServiceFilter = (typeof WORK_SUB_SERVICE_FILTERS)[number];