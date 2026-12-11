export type ContactSubmissionKind = "project" | "collaborate";

export interface ContactInquiryPayload {
  inquiryKind?: ContactSubmissionKind;
  fullName: string;
  email: string;
  companyName: string;
  selectedBranchSlug: string;
  message: string;
  portfolioUrl?: string;
  experienceLevel?: string;
  attachmentNames?: string[];
}

export interface ContactSubmissionResult {
  isSubmitted: boolean;
  confirmationMessage: string;
}