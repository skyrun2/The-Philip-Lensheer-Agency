import type { Metadata } from "next";
import { TERMS_OF_SERVICE_DOCUMENT } from "@/constants/legal-constants";
import { LegalDocumentView } from "@/features/legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing access to The Philip Agency website, intellectual property, and client engagements.",
};

export default function TermsPage() {
  return <LegalDocumentView document={TERMS_OF_SERVICE_DOCUMENT} />;
}