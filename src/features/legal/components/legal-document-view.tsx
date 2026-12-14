import Link from "next/link";
import {
  AGENCY_EMAIL,
  AGENCY_NAME,
  AGENCY_REGISTERED_ENTITY,
  AGENCY_STUDIO_ADDRESS,
} from "@/constants/app-constants";
import type { LegalDocument } from "../types/legal-types";

export interface LegalDocumentViewProps {
  document: LegalDocument;
}

export function LegalDocumentView({ document }: LegalDocumentViewProps) {
  const isPrivacyPage = document.slug === "privacy";

  return (
    <article className="bg-canvas text-ink">
      {/* Header */}
      <header className="border-b border-border bg-surface/50">
        <div className="mx-auto max-w-(--spacing-container) px-6 pt-20 pb-16 sm:pt-28 sm:pb-20 lg:px-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              {document.eyebrow}
            </p>
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Last Updated · {document.lastUpdated}
            </p>
          </div>

          <h1 className="mt-5 max-w-3xl text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            {document.title}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            {document.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-border pt-6 font-mono text-xs text-ink-muted">
            <span>Entity: {AGENCY_REGISTERED_ENTITY}</span>
            <span>Jurisdiction: {document.effectiveJurisdiction}</span>
          </div>
        </div>
      </header>

      {/* Main Content with Sticky Table of Contents */}
      <div className="mx-auto max-w-(--spacing-container) px-6 py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left Sticky Index */}
          <aside
            aria-label="Document Sections"
            className="lg:sticky lg:top-28 lg:col-span-4"
          >
            <div className="rounded-2xl border border-border bg-surface p-6">
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Contents
              </p>

              <nav className="mt-4">
                <ol className="space-y-2.5 text-sm">
                  {document.sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="group flex items-baseline gap-3 text-ink-secondary transition-colors hover:text-ink"
                      >
                        <span className="font-mono text-xs text-ink-muted group-hover:text-ink">
                          {section.indexNumber}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="mt-6 border-t border-border pt-5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  Related Document
                </p>
                <div className="mt-2.5">
                  {isPrivacyPage ? (
                    <Link
                      href="/terms"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
                    >
                      <span>Terms of Service</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    <Link
                      href="/privacy"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
                    >
                      <span>Privacy Policy</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Clause Sections */}
          <div className="space-y-12 lg:col-span-8">
            {document.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-28 border-b border-border pb-12 last:border-b-0 last:pb-0"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                    {section.indexNumber}
                  </span>
                  <h2 className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                    {section.title}
                  </h2>
                </div>

                <div className="mt-5 space-y-4 text-base leading-relaxed text-ink-secondary">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={`${section.id}-p-${idx}`}>{paragraph}</p>
                  ))}
                </div>

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-5 space-y-2.5 pl-5 text-base leading-relaxed text-ink-secondary list-disc">
                    {section.bullets.map((bullet, idx) => (
                      <li key={`${section.id}-b-${idx}`}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Legal Contact Card */}
            <div className="rounded-3xl border border-border bg-surface p-7 sm:p-9">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                Legal & Compliance Desk
              </p>
              <h3 className="mt-3 text-xl font-medium tracking-tight text-ink sm:text-2xl">
                Questions regarding this policy?
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                For formal inquiries, data access requests, or contractual
                clarifications, contact {AGENCY_NAME} directly at{" "}
                <a
                  href={`mailto:${AGENCY_EMAIL}`}
                  className="font-medium text-ink underline underline-offset-4"
                >
                  {AGENCY_EMAIL}
                </a>{" "}
                or write to our studio at {AGENCY_STUDIO_ADDRESS}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}