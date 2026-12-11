"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AGENCY_NAME } from "@/constants/app-constants";
import { SERVICE_BRANCH_SLUGS } from "@/constants/service-constants";
import { cn } from "@/utils/cn";
import { submitContactInquiry } from "../services/contact-service";
import type { ContactSubmissionKind } from "../types/contact-types";

const SERVICE_INTEREST_OPTIONS = [
  { slug: SERVICE_BRANCH_SLUGS.BUILD_CODE, label: "Build / Code" },
  {
    slug: SERVICE_BRANCH_SLUGS.BRAND_SOCIAL_MEDIA,
    label: "Brand / Social Media",
  },
  { slug: SERVICE_BRANCH_SLUGS.AI, label: "Automate / AI" },
];

const EXPERIENCE_LEVEL_OPTIONS = [
  "1–2 years · Emerging practitioner",
  "3–5 years · Mid-level specialist",
  "5–8 years · Senior lead",
  "8+ years · Principal / Director",
];

const MAX_ATTACHMENT_COUNT = 3;
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;

export interface ContactFormProps {
  activeTab?: ContactSubmissionKind;
  onTabChange?: (tab: ContactSubmissionKind) => void;
}

export function ContactForm({
  activeTab: controlledTab,
  onTabChange,
}: ContactFormProps) {
  const [internalTab, setInternalTab] =
    useState<ContactSubmissionKind>("project");
  const activeTab = controlledTab ?? internalTab;

  const setActiveTab = (nextTab: ContactSubmissionKind) => {
    setInternalTab(nextTab);
    onTabChange?.(nextTab);
    setConfirmationMessage(null);
    setErrorMessage(null);
  };

  // Shared fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedBranchSlug, setSelectedBranchSlug] = useState<string>(
    SERVICE_BRANCH_SLUGS.BUILD_CODE,
  );
  const [message, setMessage] = useState("");

  // Client Project fields
  const [companyName, setCompanyName] = useState("");

  // Careers / Apply to Collaborate fields
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    if (incoming.length === 0) return;

    const oversized = incoming.find((f) => f.size > MAX_ATTACHMENT_BYTES);
    if (oversized) {
      setErrorMessage(
        `"${oversized.name}" exceeds the 5MB per-file limit. Please attach smaller files.`,
      );
      return;
    }

    setErrorMessage(null);
    setAttachedFiles((prev) =>
      [...prev, ...incoming].slice(0, MAX_ATTACHMENT_COUNT),
    );
    event.target.value = "";
  };

  const handleRemoveFile = (indexToRemove: number) => {
    setAttachedFiles((prev) =>
      prev.filter((_, idx) => idx !== indexToRemove),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await submitContactInquiry({
        inquiryKind: activeTab,
        fullName,
        email,
        companyName:
          activeTab === "project" ? companyName : "Independent / Collaborator",
        selectedBranchSlug,
        portfolioUrl: activeTab === "collaborate" ? portfolioUrl : undefined,
        experienceLevel:
          activeTab === "collaborate" ? experienceLevel : undefined,
        attachmentNames:
          activeTab === "collaborate" && attachedFiles.length > 0
            ? attachedFiles.map((file) => file.name)
            : undefined,
        message,
      });
      setConfirmationMessage(result.confirmationMessage);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please email us directly.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="border border-border bg-surface p-6 sm:p-10 lg:p-12">
      {/* Mode Switcher Tabs: Start a Project vs Apply to Collaborate */}
      <div
        role="tablist"
        aria-label="Inquiry mode"
        className="flex flex-wrap items-center gap-2 border-b border-border pb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "project"}
          onClick={() => setActiveTab("project")}
          className={cn(
            "cursor-pointer border px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors",
            activeTab === "project"
              ? "border-border-strong bg-accent text-accent-ink"
              : "border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink",
          )}
        >
          Start a Project
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "collaborate"}
          onClick={() => setActiveTab("collaborate")}
          className={cn(
            "cursor-pointer border px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors",
            activeTab === "collaborate"
              ? "border-border-strong bg-accent text-accent-ink"
              : "border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink",
          )}
        >
          Careers · Apply to Collaborate
        </button>
      </div>

      {/* Header matching reference editorial hierarchy */}
      <div className="mt-8">
        <div className="flex items-center gap-3">
          <span className="inline-block h-[1px] w-7 bg-ink" />
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
            {activeTab === "collaborate" ? "Careers" : "Project Brief"}
          </p>
        </div>

        <h2 className="mt-3 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          {activeTab === "collaborate"
            ? "Apply to Collaborate"
            : "Start a Conversation"}
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
          {activeTab === "collaborate"
            ? "Tell us about yourself and your work. We’ll review your application and get back to you soon."
            : "Tell us what you are building, rebranding, or automating. Our partners respond within one business day."}
        </p>
      </div>

      {confirmationMessage ? (
        <div className="mt-10 border border-border-strong bg-canvas p-8 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Received
          </p>
          <p className="mt-4 text-2xl font-medium tracking-tight text-ink">
            {confirmationMessage}
          </p>
          <Button
            type="button"
            variant="outline"
            size="md"
            className="mt-6"
            onClick={() => {
              setConfirmationMessage(null);
              setMessage("");
              setAttachedFiles([]);
            }}
          >
            Submit another response
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          {/* Practice Discipline / Branch Selector */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              {activeTab === "collaborate"
                ? "Primary Craft *"
                : "Area of Interest *"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {SERVICE_INTEREST_OPTIONS.map((option) => {
                const isSelected = selectedBranchSlug === option.slug;

                return (
                  <button
                    key={option.slug}
                    type="button"
                    onClick={() => setSelectedBranchSlug(option.slug)}
                    className={cn(
                      "cursor-pointer border px-4 py-2 font-mono text-xs transition-colors",
                      isSelected
                        ? "border-border-strong bg-accent text-accent-ink"
                        : "border-border bg-canvas text-ink hover:border-border-strong",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full Name & Email Address Row */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="full-name"
                className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
              >
                Full Name *
              </label>
              <Input
                id="full-name"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Jane Smith"
                className="mt-2 bg-canvas"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
              >
                Email Address *
              </label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="jane@example.com"
                className="mt-2 bg-canvas"
              />
            </div>
          </div>

          {activeTab === "collaborate" ? (
            <>
              {/* Portfolio Link */}
              <div>
                <label
                  htmlFor="portfolio-link"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Portfolio Link *
                </label>
                <Input
                  id="portfolio-link"
                  type="url"
                  required
                  value={portfolioUrl}
                  onChange={(event) => setPortfolioUrl(event.target.value)}
                  placeholder="https://yourportfolio.com"
                  className="mt-2 bg-canvas"
                />
              </div>

              {/* Years of Experience Select */}
              <div>
                <label
                  htmlFor="experience-level"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Years of Experience *
                </label>
                <select
                  id="experience-level"
                  required
                  value={experienceLevel}
                  onChange={(event) => setExperienceLevel(event.target.value)}
                  className="mt-2 w-full border border-border bg-canvas px-4 py-3.5 text-sm text-ink transition-colors focus:border-border-strong focus:outline-none"
                >
                  <option value="" disabled>
                    Select experience level
                  </option>
                  {EXPERIENCE_LEVEL_OPTIONS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tell Us About Yourself */}
              <div>
                <label
                  htmlFor="message"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Tell Us About Yourself *
                </label>
                <Textarea
                  id="message"
                  required
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder={`Share your craft philosophy, areas of expertise, and why you'd like to collaborate with ${AGENCY_NAME}...`}
                  className="mt-2 bg-canvas"
                />
              </div>

              {/* Résumé or Work Samples File Picker */}
              <div>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                    Résumé or work samples
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    Optional · up to 3 files · 5MB each
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg"
                  onChange={handleFileChange}
                  className="sr-only"
                />

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={attachedFiles.length >= MAX_ATTACHMENT_COUNT}
                    className="inline-flex cursor-pointer items-center gap-2 border border-border bg-canvas px-4 py-2.5 font-mono text-xs text-ink transition-colors hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="h-3.5 w-3.5"
                    >
                      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                    </svg>
                    <span>Choose files</span>
                  </button>

                  {attachedFiles.map((file, idx) => (
                    <span
                      key={`${file.name}-${idx}`}
                      className="inline-flex items-center gap-2 border border-border bg-canvas px-3 py-1.5 font-mono text-[11px] text-ink"
                    >
                      <span className="max-w-[11rem] truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        aria-label={`Remove ${file.name}`}
                        className="cursor-pointer text-ink-muted hover:text-ink"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label
                  htmlFor="company-name"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Company / Organization
                </label>
                <Input
                  id="company-name"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder="Acme Corp"
                  className="mt-2 bg-canvas"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="font-mono text-[11px] uppercase tracking-widest text-ink-muted"
                >
                  Project Brief *
                </label>
                <Textarea
                  id="message"
                  required
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Scope, timeline, and goals..."
                  className="mt-2 bg-canvas"
                />
              </div>
            </>
          )}

          {errorMessage && (
            <p className="font-mono text-xs text-ink">{errorMessage}</p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Submitting..."
              : activeTab === "collaborate"
                ? "Submit Application →"
                : "Send Inquiry →"}
          </Button>
        </form>
      )}
    </div>
  );
}