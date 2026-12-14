import {
  AGENCY_EMAIL,
  AGENCY_NAME,
  AGENCY_REGISTERED_ENTITY,
  AGENCY_STUDIO_ADDRESS,
} from "@/constants/app-constants";
import type { LegalDocument } from "@/features/legal";

export const PRIVACY_POLICY_DOCUMENT: LegalDocument = {
  slug: "privacy",
  eyebrow: "Legal · Data Protection",
  title: "Privacy Policy",
  subtitle: `How ${AGENCY_NAME} collects, safeguards, and processes personal and project information across our websites, client portals, and direct communication channels.`,
  lastUpdated: "December 2026",
  effectiveJurisdiction: "United States (Wyoming) & Federal Republic of Nigeria",
  sections: [
    {
      id: "scope-and-controller",
      indexNumber: "01",
      title: "Scope & Data Controller",
      paragraphs: [
        `This Privacy Policy explains how ${AGENCY_REGISTERED_ENTITY}, operating as ${AGENCY_NAME} ("we", "us", or "our") with studios in Lagos and Makurdi, Nigeria, handles personal data collected through our website, inquiry forms, WhatsApp and email channels, and client engagements.`,
        "By visiting our site or submitting a project brief, you acknowledge the data practices described in this policy.",
      ],
    },
    {
      id: "information-we-collect",
      indexNumber: "02",
      title: "Information We Collect",
      paragraphs: [
        "We collect only the information necessary to respond to inquiries, scope engagements, deliver contracted work, and maintain site reliability:",
      ],
      bullets: [
        "Contact & Inquiry Details: Your name, email address, phone or WhatsApp number, company name, selected service interests, and project brief submitted through our contact forms or direct channels.",
        "Client & Billing Records: Contractual sign-off records, invoicing contacts, tax identification details where legally required, and project correspondence.",
        "Technical & Usage Telemetry: Standard server logs, browser type, device viewport metadata, and anonymized performance metrics used to keep our digital properties fast and secure.",
      ],
    },
    {
      id: "how-we-use-information",
      indexNumber: "03",
      title: "How We Use Information",
      paragraphs: [
        "We process personal and project information strictly for legitimate business and contractual purposes:",
      ],
      bullets: [
        "Evaluating project briefs, preparing proposals, and communicating with prospective or active clients.",
        "Designing, engineering, deploying, and supporting contracted websites, applications, brand systems, and AI workflows.",
        "Managing billing, milestone approvals, security monitoring, and legal or regulatory compliance.",
      ],
    },
    {
      id: "ai-systems-and-confidentiality",
      indexNumber: "04",
      title: "Client Confidentiality & AI Systems",
      paragraphs: [
        "Project briefs, proprietary brand assets, source code, and business datasets shared with us are treated as confidential. We do not sell, rent, or trade client data to third parties.",
        "Where an engagement involves custom AI systems, automation pipelines, or content generation, client data is isolated to dedicated project environments and is never used to train public third-party foundation models without explicit written authorization.",
      ],
    },
    {
      id: "data-sharing-and-processors",
      indexNumber: "05",
      title: "Service Providers & International Transfers",
      paragraphs: [
        "We rely on vetted infrastructure providers (such as cloud hosting, object storage, transactional email, and analytics platforms) bound by confidentiality and data-processing obligations.",
        `Because ${AGENCY_NAME} operates across the United States and Nigeria, information may be processed in jurisdictions outside your country of residence with appropriate contractual and technical safeguards in place.`,
      ],
    },
    {
      id: "retention-and-security",
      indexNumber: "06",
      title: "Data Retention & Security",
      paragraphs: [
        "We retain inquiry records and project files only for as long as necessary to fulfill active engagements, support ongoing client relationships, or satisfy statutory accounting and legal requirements.",
        "Access to internal repositories, staging environments, and client records is restricted to authorized team members using encrypted connections and role-based access controls.",
      ],
    },
    {
      id: "your-privacy-rights",
      indexNumber: "07",
      title: "Your Rights & Choices",
      paragraphs: [
        "Depending on your jurisdiction—including rights under the Nigeria Data Protection Act (NDPA), GDPR, or applicable US state privacy laws—you may request access to, correction of, export of, or deletion of personal data we hold about you.",
        `To exercise any privacy right, email ${AGENCY_EMAIL} or send written notice to ${AGENCY_STUDIO_ADDRESS}. We respond to verified requests within 30 days.`,
      ],
    },
  ],
};

export const TERMS_OF_SERVICE_DOCUMENT: LegalDocument = {
  slug: "terms",
  eyebrow: "Legal · Terms & Conditions",
  title: "Terms of Service",
  subtitle: `The terms governing access to ${AGENCY_NAME} digital properties, project inquiries, intellectual property, and client engagements.`,
  lastUpdated: "December 2026",
  effectiveJurisdiction: "State of Wyoming, United States",
  sections: [
    {
      id: "acceptance-of-terms",
      indexNumber: "01",
      title: "Acceptance of Terms",
      paragraphs: [
        `These Terms of Service ("Terms") govern your access to and use of the website, content, and digital services operated by ${AGENCY_REGISTERED_ENTITY}, doing business as ${AGENCY_NAME} ("we", "us", or "our").`,
        "By accessing our website or submitting an inquiry, you agree to comply with these Terms. Where you enter into a separate Master Services Agreement (MSA) or Statement of Work (SOW) with us, the signed SOW or MSA governs in the event of any conflict.",
      ],
    },
    {
      id: "services-and-proposals",
      indexNumber: "02",
      title: "Proposals, Scope & Engagements",
      paragraphs: [
        "Information published on our website—including case studies, service descriptions, and timelines—is provided for general informational purposes and does not constitute a binding offer.",
        "A formal engagement begins only upon mutual execution of a written Statement of Work or proposal and receipt of the agreed kickoff deposit. Any out-of-scope additions requested during delivery are scoped and approved in writing prior to execution.",
      ],
    },
    {
      id: "client-responsibilities",
      indexNumber: "03",
      title: "Client Responsibilities & Approvals",
      paragraphs: [
        "Timely delivery depends on collaborative feedback. Clients agree to provide required brand assets, domain or infrastructure credentials, domain expertise, and milestone approvals within agreed review windows.",
        "Delays in client feedback or third-party dependencies may adjust scheduled milestone dates proportionally.",
      ],
    },
    {
      id: "fees-and-payment",
      indexNumber: "04",
      title: "Fees, Milestones & Payment Terms",
      paragraphs: [
        "Unless otherwise specified in an SOW, projects are billed on a fixed-fee milestone basis—typically starting with a 50% kickoff deposit, followed by scheduled deliverable milestones, with final payment due prior to production handoff or repository transfer.",
        "Third-party software licenses, cloud hosting fees, paid API usage, stock assets, and domain registrations are billed separately or provisioned directly under the client’s accounts.",
      ],
    },
    {
      id: "intellectual-property",
      indexNumber: "05",
      title: "Intellectual Property Rights",
      paragraphs: [
        `All visual designs, typography, code, copy, and case study materials displayed on this website remain the exclusive intellectual property of ${AGENCY_NAME} or its respective licensors and may not be reproduced or scraped without prior written consent.`,
        `Upon receipt of full payment under an executed SOW, ownership of custom deliverables created specifically for the client transfers to the client, excluding ${AGENCY_NAME}’s pre-existing internal frameworks, developer tooling, and open-source libraries, for which the client receives a perpetual, non-exclusive license to operate the deliverable.`,
      ],
    },
    {
      id: "acceptable-use",
      indexNumber: "06",
      title: "Acceptable Use of Website",
      paragraphs: [
        "You agree not to misuse our website, attempt unauthorized access to our servers or APIs, introduce malicious code, or use automated scraping tools to harvest content or contact information.",
      ],
    },
    {
      id: "warranties-and-liability",
      indexNumber: "07",
      title: "Disclaimers & Limitation of Liability",
      paragraphs: [
        "Our website and public content are provided on an \"as is\" and \"as available\" basis without warranties of any kind, whether express or implied.",
        `To the fullest extent permitted by applicable law, ${AGENCY_NAME} shall not be liable for any indirect, incidental, consequential, or lost-profit damages arising out of your use of this website, and our aggregate liability for any claim relating to an engagement shall not exceed the fees actually paid to us under the applicable Statement of Work.`,
      ],
    },
    {
      id: "governing-law",
      indexNumber: "08",
      title: "Governing Law & Contact",
      paragraphs: [
        "These Terms are governed by and construed in accordance with the laws of the State of Wyoming, United States, without regard to conflict-of-law principles.",
        `Questions regarding these Terms may be directed to ${AGENCY_EMAIL}.`,
      ],
    },
  ],
};