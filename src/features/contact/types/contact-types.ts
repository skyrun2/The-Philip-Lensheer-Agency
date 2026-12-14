export type ContactDeliveryChannel = "whatsapp" | "email";

export interface ContactInquiryPayload {
  channel: ContactDeliveryChannel;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  selectedInterests: string[];
  projectBrief?: string;
}

export interface ContactSubmissionResult {
  isSubmitted: boolean;
  confirmationMessage: string;
}