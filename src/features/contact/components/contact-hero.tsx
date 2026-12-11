"use client";

import { useEffect, useState } from "react";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import {
  AGENCY_EMAIL,
  AGENCY_NAME,
  AGENCY_PHONE_DISPLAY,
  AGENCY_PHONE_HREF,
  AGENCY_WHATSAPP_DISPLAY,
  AGENCY_WHATSAPP_URL,
} from "@/constants/app-constants";
import { cn } from "@/utils/cn";

type InquiryTab = "project" | "collaborate";

interface ContactHeroProps {
  activeTab: InquiryTab;
  onSelectTab: (tab: InquiryTab) => void;
}

const STUDIO_DESKS = [
  {
    code: "LOS · HQ",
    city: "Lagos Studio",
    timeZone: "Africa/Lagos",
    regionLabel: "WAT (UTC+1)",
  },
  {
    code: "US · REG",
    city: "Wyoming Desk",
    timeZone: "America/Denver",
    regionLabel: "MST (UTC-7)",
  },
] as const;

function formatDeskTime(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone,
    }).format(date);
  } catch {
    return "09:00:00";
  }
}

export function ContactHero({ activeTab, onSelectTab }: ContactHeroProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const handleJumpToForm = (tab: InquiryTab) => {
    onSelectTab(tab);
    const formSection = document.getElementById("contact-inquiry-desk");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      aria-label="Contact Hero"
      className="relative overflow-hidden border-b border-border bg-canvas pt-16 pb-20 sm:pt-24 sm:pb-28"
    >
      {/* Subtle architectural coordinate grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] opacity-35 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,#000_40%,transparent_100%)]"
      />

      <div className="relative mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        {/* Top Metadata & Live Studio Clocks Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div className="flex items-center gap-3">
            <span className="inline-block h-2 w-2 rounded-full bg-ink" />
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Contact & Inquiries · {AGENCY_NAME}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {STUDIO_DESKS.map((desk) => (
              <div
                key={desk.code}
                className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest"
              >
                <span className="text-ink-muted">{desk.code}</span>
                <span className="text-ink tabular-nums">
                  {now ? formatDeskTime(now, desk.timeZone) : "--:--:--"}
                </span>
                <span className="hidden text-ink-muted sm:inline">
                  {desk.regionLabel}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Main Editorial Split */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:items-end">
          <EditorialReveal className="lg:col-span-8">
            <h1 className="max-w-4xl text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-[4.25rem]">
              <span>Initiate a brief,</span>{" "}
              <span className="text-ink-muted">
                explore a partnership, or join the senior bench.
              </span>
            </h1>

            <p className="mt-8 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Every engagement starts with a direct conversation with our
              principals—no account layers, no templated pitches. Choose a track
              below or reach a desk directly.
            </p>

            {/* Dual-Track Switcher Pills */}
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleJumpToForm("project")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2.5 border px-5 py-3 font-mono text-xs uppercase tracking-widest transition-all",
                  activeTab === "project"
                    ? "border-border-strong bg-accent text-accent-ink"
                    : "border-border bg-canvas text-ink hover:border-border-strong",
                )}
              >
                <span>01 / Start a Project</span>
                <span aria-hidden="true">↓</span>
              </button>

              <button
                type="button"
                onClick={() => handleJumpToForm("collaborate")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2.5 border px-5 py-3 font-mono text-xs uppercase tracking-widest transition-all",
                  activeTab === "collaborate"
                    ? "border-border-strong bg-accent text-accent-ink"
                    : "border-border bg-canvas text-ink hover:border-border-strong",
                )}
              >
                <span>02 / Apply to Collaborate</span>
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </EditorialReveal>

          {/* Right Live Dispatch Card */}
          <EditorialReveal delaySeconds={0.1} className="lg:col-span-4">
            <div className="border border-border-strong bg-surface p-7 sm:p-8">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  Direct Dispatch
                </span>
                <span className="font-mono text-[11px] uppercase tracking-widest text-ink">
                  &lt; 24h Response
                </span>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                    New Briefs
                  </p>
                  <a
                    href={`mailto:${AGENCY_EMAIL}`}
                    className="mt-1 inline-block text-base font-medium text-ink underline-offset-4 hover:underline"
                  >
                    {AGENCY_EMAIL}
                  </a>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                    Direct Line & WhatsApp
                  </p>
                  <div className="mt-1 flex flex-col gap-1 text-sm text-ink-secondary">
                    <a href={AGENCY_PHONE_HREF} className="hover:text-ink">
                      {AGENCY_PHONE_DISPLAY}
                    </a>
                    <a
                      href={AGENCY_WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-ink"
                    >
                      {AGENCY_WHATSAPP_DISPLAY} (WhatsApp ↗)
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </div>
    </section>
  );
}