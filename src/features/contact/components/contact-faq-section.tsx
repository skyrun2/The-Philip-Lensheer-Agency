"use client";

import { useState } from "react";
import { AGENCY_NAME } from "@/constants/app-constants";
import { cn } from "@/utils/cn";

export interface ContactFaqItem {
  id: string;
  question: string;
  answer: string;
}

const CONTACT_FAQ_ITEMS: ContactFaqItem[] = [
  {
    id: "project-timeline",
    question: "How long does a website or product project usually take?",
    answer:
      "Most flagship marketing websites take 4 to 6 weeks from kickoff to launch, while custom web applications, e-commerce platforms, and AI-integrated products typically span 6 to 12 weeks depending on scope and integrations.",
  },
  {
    id: "project-pricing",
    question: "How much does an engagement with The Philip Agency cost?",
    answer:
      "Every build is scoped around business outcomes rather than rigid templates. Once we review your brief, we provide a transparent fixed-fee proposal with clear milestones before any work begins.",
  },
  {
    id: "limited-budget",
    question: "We have a focused budget—will you still work with us?",
    answer:
      "Yes. For early-stage founders and lean teams, we structure phased MVP or core brand sprints that ship high-impact essentials first so you can validate quickly and expand later.",
  },
  {
    id: "in-house-execution",
    question: "Do you outsource any design or engineering work?",
    answer:
      "No. Every brand system, interface, codebase, and AI workflow is architected and built directly by our senior in-house team across our Lagos and Makurdi studios.",
  },
  {
    id: "services-offered",
    question: "What services do you offer?",
    answer:
      "We operate across three core practices: Build (websites, MVPs, e-commerce, mobile apps, SEO & performance), Brand (brand identity, social media systems, executive positioning), and Automate (custom chatbots, embedded AI systems, and content pipelines).",
  },
  {
    id: "remote-collaboration",
    question: "We’re not based in Lagos or Makurdi—does that matter?",
    answer:
      "Not at all. We partner with founders and enterprises across Nigeria, the UK, North America, and Europe using async updates, shared staging environments, and scheduled video reviews.",
  },
  {
    id: "payment-terms",
    question: "What are your payment terms?",
    answer:
      "Projects typically begin with a 50% kickoff deposit, followed by milestone-based installments tied to approved design and engineering deliverables, with the final balance due upon launch.",
  },
  {
    id: "meetings-cadence",
    question: "How many meetings and check-ins can we expect?",
    answer:
      "As many as the project needs—without calendar bloat. We run a structured kickoff, weekly sprint demos, and direct WhatsApp or Slack access to your project lead throughout delivery.",
  },
  {
    id: "discovery-call",
    question: "Can we arrange a quick call or WhatsApp chat first?",
    answer:
      "Yes. Use the WhatsApp switcher in the form above to message our team immediately, or send your brief by email and we will schedule a 20-minute discovery call within one business day.",
  },
];

export function ContactFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const handleToggleFaq = (faqId: string) => {
    setOpenFaqId((prev) => (prev === faqId ? null : faqId));
  };

  return (
    <section
      aria-label="Frequently Asked Questions"
      className="mx-auto max-w-(--spacing-container) px-6 pb-28 lg:px-12"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
        {/* Left: Compact Sticky Intro */}
        <div className="lg:sticky lg:top-28 lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            Answers to your questions
          </p>
          <h2 className="mt-3 text-2xl font-medium leading-[1.2] tracking-tight text-ink sm:text-3xl">
            Everything you need to know before starting with {AGENCY_NAME}.
          </h2>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-secondary">
            Straightforward details on timelines, pricing, collaboration, and
            how our studios deliver.
          </p>
        </div>

        {/* Right: Single-Open Window-Blind Accordion Stack (~17% narrower) */}
        <div className="lg:col-span-8 lg:flex lg:justify-end">
          <div className="w-full space-y-3 lg:w-[83%]">
            {CONTACT_FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-trigger-${item.id}`;

              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-border bg-surface"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggleFaq(item.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-5 px-6 py-5 text-left sm:px-7 sm:py-6"
                  >
                    <span className="text-base font-medium leading-snug tracking-tight text-ink sm:text-lg">
                      {item.question}
                    </span>

                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center text-ink"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={cn(
                          "h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isOpen ? "rotate-90" : "rotate-0",
                        )}
                      >
                        <path d="M7 17 17 7" />
                        <path d="M7 7h10v10" />
                      </svg>
                    </span>
                  </button>

                  {/* Smooth Window-blind downward reveal */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={cn(
                          "px-6 pb-6 text-sm leading-relaxed text-ink-secondary transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-7 sm:pb-7 sm:text-base",
                          isOpen ? "translate-y-0" : "-translate-y-2.5",
                        )}
                      >
                        <div className="border-t border-border/70 pt-4">
                          {item.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}