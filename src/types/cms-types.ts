export interface SeoMetadata {
  metaTitle: string;
  metaDescription: string;
}

export interface CmsCollectionResponse<TItem> {
  items: TItem[];
  totalCount: number;
}