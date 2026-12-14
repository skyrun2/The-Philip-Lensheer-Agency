export interface LegalSection {
  id: string;
  indexNumber: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocument {
  slug: "privacy" | "terms";
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  effectiveJurisdiction: string;
  sections: LegalSection[];
}