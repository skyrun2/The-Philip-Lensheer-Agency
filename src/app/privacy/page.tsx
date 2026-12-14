import type { Metadata } from "next";
import { PRIVACY_POLICY_DOCUMENT } from "@/constants/legal-constants";
import { LegalDocumentView } from "@/features/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How The Philip Agency collects, protects, and processes personal and project data.",
};

export default function PrivacyPage() {
  return <LegalDocumentView document={PRIVACY_POLICY_DOCUMENT} />;
}