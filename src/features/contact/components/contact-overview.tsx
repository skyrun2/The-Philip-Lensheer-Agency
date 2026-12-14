import {
  AGENCY_EMAIL,
  AGENCY_WHATSAPP_DISPLAY,
  AGENCY_WHATSAPP_URL,
} from "@/constants/app-constants";
import { ContactFaqSection } from "./contact-faq-section";
import { ContactForm } from "./contact-form";
import { ContactHero } from "./contact-hero";
import { ContactOfficesSlider } from "./contact-offices-slider";

export function ContactOverview() {
  return (
    <>
      <ContactHero />

      <section
        id="contact-inquiry-desk"
        aria-label="Project Brief Form and Direct Contact"
        className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12"
      >
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left: What the form is for */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Project Brief
            </p>
            <h2 className="mt-4 text-3xl font-medium leading-[1.14] tracking-tight text-ink sm:text-4xl">
              Tell us what you are building, rebranding, or automating.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink-secondary">
              Use this brief to share your name, the disciplines you need, and a
              quick overview of your goals. Send it straight via WhatsApp for an
              instant conversation or switch to Email if you prefer a formal
              thread—our partners reply within one business day.
            </p>
          </div>

          {/* Right: Rounded WhatsApp / Email Form + Direct Reach Below */}
          <div className="lg:col-span-7">
            <ContactForm />

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 px-2 text-sm">
              <span className="text-ink-muted">
                Alternatively, reach us directly:
              </span>
              <a
                href={`mailto:${AGENCY_EMAIL}`}
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                {AGENCY_EMAIL}
              </a>
              <a
                href={AGENCY_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                {AGENCY_WHATSAPP_DISPLAY} (WhatsApp ↗)
              </a>
            </div>
          </div>
        </div>
      </section>

      <ContactOfficesSlider />

      <ContactFaqSection />
    </>
  );
}