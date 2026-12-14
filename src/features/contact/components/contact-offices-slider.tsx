"use client";

import { useEffect, useState } from "react";
import {
  AGENCY_NAME,
  AGENCY_STUDIO_ADDRESS,
  SOCIAL_LINKS,
} from "@/constants/app-constants";
import { cn } from "@/utils/cn";

export interface StudioOfficeSlide {
  id: string;
  cityLabel: string;
  heading: string;
  description: string;
  addressLines: string[];
  directionsUrl: string;
  imageUrl: string;
  imageAlt: string;
}

const STUDIO_OFFICE_SLIDES: StudioOfficeSlide[] = [
  {
    id: "lagos",
    cityLabel: "Lagos",
    heading: "Our Lagos Office",
    description:
      "Positioned in the heart of Ikoyi’s commercial district, our Lagos studio is minutes from the Lekki-Ikoyi Link Bridge, Victoria Island, and key diplomatic corridors.",
    addressLines: [
      AGENCY_NAME,
      ...AGENCY_STUDIO_ADDRESS.split(",").map((part) => part.trim()),
      "Nigeria",
    ],
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=Mulliner+Towers+39+Alfred+Rewane+Road+Ikoyi+Lagos",
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Modern collaborative office workspace for The Philip Agency in Lagos",
  },
  {
    id: "makurdi",
    cityLabel: "Makurdi",
    heading: "Our Makurdi Office",
    description:
      "Located along the Old GRA executive corridor in Benue’s capital, our Makurdi hub connects regional engineering talent with direct access to central Nigeria.",
    addressLines: [
      AGENCY_NAME,
      "24 Kashim Ibrahim Way",
      "Old GRA, Makurdi",
      "Benue State, Nigeria",
    ],
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=Kashim+Ibrahim+Way+Old+GRA+Makurdi+Benue+State",
    imageUrl:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Contemporary creative studio office interior for The Philip Agency in Makurdi",
  },
];

const OFFICE_AUTO_ADVANCE_MS = 6500;

function SocialBadgeIcon({ label }: { label: string }) {
  switch (label.toLowerCase()) {
    case "linkedin":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "instagram":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "github":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case "x.com":
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-3.5 w-3.5"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
  }
}

export function ContactOfficesSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STUDIO_OFFICE_SLIDES.length);
    }, OFFICE_AUTO_ADVANCE_MS);

    return () => window.clearInterval(timerId);
  }, [isPaused]);

  return (
    <section
      aria-label="Our Studio Offices"
      className="mx-auto max-w-(--spacing-container) px-6 pb-24 lg:px-12"
    >
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="w-full rounded-3xl border border-border bg-surface p-6 sm:p-10 lg:p-12"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Office Switcher, Stable-Height Cross-Fading Details */}
          <div className="flex flex-col justify-between lg:col-span-5">
            {/* Office Selector Pills (No Numbers) */}
            <div className="flex flex-wrap items-center gap-2">
              {STUDIO_OFFICE_SLIDES.map((office, idx) => {
                const isActive = idx === activeIndex;

                return (
                  <button
                    key={office.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={isActive}
                    className={cn(
                      "cursor-pointer rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-widest transition-colors",
                      isActive
                        ? "border-border-strong bg-accent text-accent-ink"
                        : "border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink",
                    )}
                  >
                    {office.cityLabel}
                  </button>
                );
              })}
            </div>

            {/* Stacked Grid ensures card height stays locked across all office slides */}
            <div className="mt-7 grid grid-cols-1 grid-rows-1">
              {STUDIO_OFFICE_SLIDES.map((office, idx) => {
                const isVisible = idx === activeIndex;

                return (
                  <div
                    key={office.id}
                    aria-hidden={!isVisible}
                    className={cn(
                      "col-start-1 row-start-1 transition-opacity duration-500 ease-out",
                      isVisible
                        ? "z-10 opacity-100"
                        : "pointer-events-none z-0 opacity-0",
                    )}
                  >
                    <h2 className="text-3xl font-medium leading-[1.12] tracking-tight text-ink sm:text-4xl">
                      {office.heading}
                    </h2>

                    <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
                      {office.description}
                    </p>

                    {/* Studio Address & Follow Us Two-Column Row */}
                    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-medium tracking-tight text-ink">
                          Studio Address
                        </p>
                        <div className="mt-2.5 flex items-start gap-2 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink"
                          >
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                          </svg>
                          <address className="not-italic">
                            {office.addressLines.map((line, lineIdx) => (
                              <span key={`${line}-${lineIdx}`} className="block">
                                {line}
                              </span>
                            ))}
                          </address>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium tracking-tight text-ink">
                          Follow us
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3.5">
                          {SOCIAL_LINKS.map((social) => (
                            <a
                              key={social.label}
                              href={social.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={social.label}
                              title={social.label}
                              tabIndex={isVisible ? undefined : -1}
                              className="inline-flex items-center justify-center text-ink-secondary transition-colors hover:text-ink"
                            >
                              <SocialBadgeIcon label={social.label} />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Get Directions Pill Button (No Arrow) */}
                    <div className="mt-9">
                      <a
                        href={office.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isVisible ? undefined : -1}
                        className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-xs font-medium text-accent-ink transition-opacity hover:opacity-85 sm:text-sm"
                      >
                        Get directions
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Cross-Fading Office Photo Stack (No Arrows) */}
          <div className="lg:col-span-7">
            <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border border-border bg-canvas">
              {STUDIO_OFFICE_SLIDES.map((office, idx) => {
                const isVisible = idx === activeIndex;

                return (
                  <div
                    key={office.id}
                    aria-hidden={!isVisible}
                    className={cn(
                      "absolute inset-0 transition-opacity duration-700 ease-out",
                      isVisible
                        ? "z-10 opacity-100"
                        : "pointer-events-none z-0 opacity-0",
                    )}
                  >
                    <img
                      src={office.imageUrl}
                      alt={office.imageAlt}
                      className={cn(
                        "h-full w-full object-cover transition-transform duration-1000 ease-out",
                        isVisible ? "scale-100" : "scale-[1.03]",
                      )}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}