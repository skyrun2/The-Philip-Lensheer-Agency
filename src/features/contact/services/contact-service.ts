import {
  AGENCY_WHATSAPP_URL,
  CMS_API_BASE_URL,
} from "@/constants/app-constants";
import type {
  ContactInquiryPayload,
  ContactSubmissionResult,
} from "../types/contact-types";

const DEFAULT_INQUIRER_NAME = "Prospective Client";
const DEFAULT_PROJECT_BRIEF =
  "I’d like to discuss a new project and explore working together.";

export function buildContactWhatsAppUrl(
  payload: ContactInquiryPayload,
): string {
  const baseUrl = AGENCY_WHATSAPP_URL.split("?")[0];
  const resolvedName = payload.fullName?.trim() || DEFAULT_INQUIRER_NAME;
  const interestsLine =
    payload.selectedInterests.length > 0
      ? payload.selectedInterests.join(", ")
      : "General Inquiry";
  const resolvedBrief = payload.projectBrief?.trim() || DEFAULT_PROJECT_BRIEF;

  const messageLines = [
    `Hello The Philip Agency, my name is ${resolvedName}.`,
    `Area of Interest: ${interestsLine}`,
    `Project Brief: ${resolvedBrief}`,
  ];

  return `${baseUrl}?text=${encodeURIComponent(messageLines.join("\n"))}`;
}

export async function submitContactInquiry(
  payload: ContactInquiryPayload,
): Promise<ContactSubmissionResult> {
  const resolvedName = payload.fullName?.trim() || DEFAULT_INQUIRER_NAME;
  const resolvedInterests =
    payload.selectedInterests.length > 0
      ? payload.selectedInterests
      : ["General Inquiry"];
  const resolvedBrief = payload.projectBrief?.trim() || DEFAULT_PROJECT_BRIEF;

  if (payload.channel === "whatsapp") {
    const whatsappUrl = buildContactWhatsAppUrl({
      ...payload,
      fullName: resolvedName,
      selectedInterests: resolvedInterests,
      projectBrief: resolvedBrief,
    });
    if (typeof window !== "undefined") {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }

    return {
      isSubmitted: true,
      confirmationMessage:
        "WhatsApp opened with your message ready. Send it there to connect directly with our team.",
    };
  }

  if (CMS_API_BASE_URL) {
    const response = await fetch(`${CMS_API_BASE_URL}/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inquiry_kind: "project",
        channel: payload.channel,
        full_name: resolvedName,
        email: payload.email?.trim(),
        phone_number: payload.phoneNumber?.trim() || undefined,
        interests: resolvedInterests,
        message: resolvedBrief,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to submit inquiry. Please try again.");
    }
  }

  return {
    isSubmitted: true,
    confirmationMessage:
      "Thank you. Your brief has been received and our partners will respond within one business day.",
  };
}