export interface HomeStageReelItem {
  id: "build" | "brand" | "automate";
  indexLabel: string;
  branchLabel: string;
  headline: string;
  href: string;
  canvasKind: "architecture" | "strands" | "chatbot";
}

export const HOME_STAGE_REEL_ITEMS: readonly HomeStageReelItem[] = [
  {
    id: "build",
    indexLabel: "01",
    branchLabel: "Build",
    headline: "Systems engineered to scale.",
    href: "/services/build",
    canvasKind: "architecture",
  },
  {
    id: "brand",
    indexLabel: "02",
    branchLabel: "Brand",
    headline: "Identity shaped into clarity.",
    href: "/services/brand",
    canvasKind: "strands",
  },
  {
    id: "automate",
    indexLabel: "03",
    branchLabel: "Automate",
    headline: "Intelligence in every workflow.",
    href: "/services/automate",
    canvasKind: "chatbot",
  },
] as const;

export const HOME_STAGE_REEL_INTERVAL_MS = 5200;

export interface HeroHeadlineToken {
  id: string;
  text: string;
  isAnchorWord: boolean;
}

export const HERO_HEADLINE_TOKENS: readonly HeroHeadlineToken[] = [
  { id: "helping", text: "Helping", isAnchorWord: true },
  { id: "our", text: "our", isAnchorWord: false },
  { id: "partners", text: "partners", isAnchorWord: false },
  { id: "build", text: "build", isAnchorWord: false },
  { id: "original", text: "original", isAnchorWord: false },
  { id: "brands", text: "brands", isAnchorWord: true },
  { id: "that", text: "that", isAnchorWord: false },
  { id: "shine", text: "shine.", isAnchorWord: true },
] as const;

export const HERO_SHOWCASE_VIDEO_SRC = "/assets/media/herovid.mp4";
export const HERO_TAGLINE_TEXT = "For brands and teams ready to scale.";
export const HERO_PRIMARY_CTA_LABEL = "Start a Project";
export const HERO_PRIMARY_CTA_HREF = "/contact";

export const HOME_BRAND_LEFT_MEDIA_SRC = "/assets/media/film_burn_v4.webp";
export const HOME_BRAND_RIGHT_VIDEO_SRC =
  "https://cdn.recent.design/items/cvlbs4p/0/480x852.mp4";
export const HOME_BRAND_SLANTED_LINES: readonly [string, string, string] = [
  "Shape",
  "A better",
  "Future.",
];

export interface HomeOfferingsSlide {
  id: string;
  categoryLabel: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
}

export const HOME_OFFERINGS_HEADING =
  "We make brands, products, websites, and campaigns.";
export const HOME_OFFERINGS_DESCRIPTION =
  "We design across brand, product, and marketing, so every touchpoint works together and tells the same story.";
export const HOME_OFFERINGS_CTA_LABEL = "See our offerings";
export const HOME_OFFERINGS_CTA_HREF = "/services";
export const HOME_OFFERINGS_INTERVAL_MS = 4500;

export const HOME_OFFERINGS_SLIDES: readonly HomeOfferingsSlide[] = [
  {
    id: "ecommerce",
    categoryLabel: "01 / E-Commerce",
    title: "High-converting storefronts & digital retail",
    imageSrc: "/assets/img/eccomerce.jpg",
    imageAlt: "E-commerce storefront showcase",
  },
  {
    id: "flagship-sites",
    categoryLabel: "02 / Flagship Sites",
    title: "Bespoke brand flagships engineered for clarity",
    imageSrc: "/assets/img/brand.jpg",
    imageAlt: "Flagship brand website showcase",
  },
  {
    id: "portfolios",
    categoryLabel: "03 / Portfolios",
    title: "Editorial personal & studio showcase platforms",
    imageSrc: "/assets/img/personal.jpg",
    imageAlt: "Portfolio showcase platform",
  },
  {
    id: "mobile-products",
    categoryLabel: "04 / Digital Products",
    title: "Native mobile & interactive product experiences",
    imageSrc: "/assets/img/mobile.jpg",
    imageAlt: "Mobile digital product showcase",
  },
] as const;