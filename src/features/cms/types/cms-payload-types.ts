export interface CmsSubServicePayload {
  id: string;
  slug: string;
  title: string;
  summary: string;
  deliverables: string[];
  body_sections: {
    heading: string;
    content: string;
  }[];
}

export interface CmsBentoMediaAsset {
  url: string;
  alt: string;
  caption?: string;
  is_video?: boolean;
}

export type CmsBentoSlotPayload =
  | {
      id: string;
      kind: "live";
      preset_key: "build-pipeline" | "brand-specimen" | "ai-retrieval";
      label?: string;
    }
  | {
      id: string;
      kind: "cascade";
      items: CmsBentoMediaAsset[];
    }
  | {
      id: string;
      kind: "single";
      asset: CmsBentoMediaAsset;
    };

export interface CmsServiceBranchPayload {
  id: string;
  slug: string;
  index_number: string;
  title: string;
  tagline: string;
  overview: string;
  bento_slots: CmsBentoSlotPayload[];
  sub_services: CmsSubServicePayload[];
}

export interface CmsProjectPayload {
  id: string;
  slug: string;
  title: string;
  client_name: string;
  branch_slug: string;
  branch_label: string;
  sub_services: string[];
  year: string;
  summary: string;
  challenge: string;
  outcome: string;
  image_url: string;
  metrics: { label: string; value: string }[];
  is_featured: boolean;
}

export interface CmsArticlePayload {
  id: string;
  slug: string;
  title: string;
  category: string;
  published_at: string;
  reading_time_minutes: number;
  excerpt: string;
  cover_image_url: string;
  aspect_ratio?: "tall" | "wide" | "square";
  body_paragraphs: string[];
}