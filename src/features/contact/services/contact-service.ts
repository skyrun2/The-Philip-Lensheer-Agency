import { CMS_API_BASE_URL } from "@/constants/app-constants";
import type {
  ContactInquiryPayload,
  ContactSubmissionResult,
} from "../types/contact-types";

export async function submitContactInquiry(
  payload: ContactInquiryPayload,
): Promise<ContactSubmissionResult> {
  const inquiryKind = payload.inquiryKind ?? "project";

  if (CMS_API_BASE_URL) {
    const response = await fetch(`${CMS_API_BASE_URL}/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiry_kind: inquiryKind,
        full_name: payload.fullName,
        email: payload.email,
        company_name: payload.companyName,
        branch_slug: payload.selectedBranchSlug,
        portfolio_url: payload.portfolioUrl,
        experience_level: payload.experienceLevel,
        attachment_names: payload.attachmentNames,
        message: payload.message,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to submit inquiry. Please try again.");
    }
  }

  return {
    isSubmitted: true,
    confirmationMessage:
      inquiryKind === "collaborate"
        ? "Thank you. Your collaboration application and portfolio have been received by our partners for review."
        : "Thank you. Your brief has been received and our partners will respond within one business day.",
  };
}