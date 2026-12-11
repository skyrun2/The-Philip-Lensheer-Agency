import Link from "next/link";
import { AgencyLogo } from "@/components/shared/agency-logo";
import { ScrollToTopButton } from "@/components/shared/scroll-to-top-button";
import {
  AGENCY_EMAIL,
  AGENCY_NAME,
  AGENCY_OFFICE_HOURS,
  AGENCY_PHONE_DISPLAY,
  AGENCY_PHONE_HREF,
  AGENCY_WHATSAPP_DISPLAY,
  AGENCY_WHATSAPP_URL,
  LEGAL_LINKS,
  SOCIAL_LINKS,
} from "@/constants/app-constants";

const FOOTER_QUICK_LINKS = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/our-work" },
  { label: "Digital Blog", href: "/digital-blog" },
  { label: "Work With Us", href: "/contact" },
  { label: "Contact", href: "/contact" },
] as const;

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-canvas">
      <div className="mx-auto max-w-(--spacing-container) px-6 py-20 lg:px-12">
        {/* Detailed 4-Column Top Footer Row */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Brand Identity & Positioning Statement */}
          <div className="lg:col-span-4">
            <AgencyLogo />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-secondary">
              {AGENCY_NAME} is a multidisciplinary digital practice specializing
              in software engineering, brand identity systems, and applied AI
              automation. Where clarity meets execution.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-ink">
              Quick Links
            </p>
            <ul className="mt-5 space-y-3">
              {FOOTER_QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-secondary transition-colors hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Direct Contact with Icons */}
          <div className="lg:col-span-3">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-ink">
              Contact
            </p>
            <ul className="mt-5 space-y-3.5 text-sm text-ink-secondary">
              <li>
                <a
                  href={AGENCY_PHONE_HREF}
                  className="inline-flex items-center gap-3 transition-colors hover:text-ink"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-4 w-4 shrink-0 text-ink"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span>{AGENCY_PHONE_DISPLAY}</span>
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${AGENCY_EMAIL}`}
                  className="inline-flex items-center gap-3 transition-colors hover:text-ink"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-4 w-4 shrink-0 text-ink"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <span className="break-all">{AGENCY_EMAIL}</span>
                </a>
              </li>

              <li>
                <a
                  href={AGENCY_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 transition-colors hover:text-ink"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-4 w-4 shrink-0 text-ink"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  <span>{AGENCY_WHATSAPP_DISPLAY}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Office Hours */}
          <div className="lg:col-span-3">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-ink">
              Office Hours
            </p>
            <dl className="mt-5 space-y-3.5 text-sm">
              {AGENCY_OFFICE_HOURS.map((schedule) => (
                <div
                  key={schedule.days}
                  className="flex items-center justify-between gap-4 border-b border-border/60 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <dt className="text-ink-secondary">{schedule.days}:</dt>
                  <dd className="font-mono text-xs text-ink">
                    {schedule.hours}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Bottom Utility Row: Socials, Legal, Copyright & Scroll Up */}
        <div className="mt-20 flex flex-col justify-between gap-6 border-t border-border pt-8 text-sm text-ink-muted md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-6">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-ink"
              >
                <span>{social.label}</span>
                <span aria-hidden="true" className="text-xs">
                  ↗
                </span>
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <span className="font-mono text-xs">
              © {currentYear} {AGENCY_NAME}
            </span>

            {LEGAL_LINKS.map((legal) => (
              <Link
                key={legal.label}
                href={legal.href}
                className="transition-colors hover:text-ink"
              >
                {legal.label}
              </Link>
            ))}

            <ScrollToTopButton />
          </div>
        </div>
      </div>
    </footer>
  );
}