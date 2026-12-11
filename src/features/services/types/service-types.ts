export interface SubService {
  id: string;
  slug: string;
  title: string;
  summary: string;
  deliverables: string[];
  bodySections: {
    heading: string;
    content: string;
  }[];
}

export interface BentoMediaAsset {
  url: string;
  alt: string;
  caption?: string;
  isVideo?: boolean;
}

export type BentoLivePresetKey =
  | "build-pipeline"
  | "brand-specimen"
  | "ai-retrieval";

export type BentoSlot =
  | {
      id: string;
      kind: "live";
      presetKey: BentoLivePresetKey;
      label?: string;
    }
  | {
      id: string;
      kind: "cascade";
      items: BentoMediaAsset[];
    }
  | {
      id: string;
      kind: "single";
      asset: BentoMediaAsset;
    };

export interface ServiceBranch {
  id: string;
  slug: string;
  indexNumber: string;
  title: string;
  tagline: string;
  overview: string;
  bentoSlots: BentoSlot[];
  subServices: SubService[];
}