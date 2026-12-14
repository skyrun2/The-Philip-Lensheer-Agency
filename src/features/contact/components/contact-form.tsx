"use client";

import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/utils/cn";
import { submitContactInquiry } from "../services/contact-service";
import type { ContactDeliveryChannel } from "../types/contact-types";

interface AreaOfInterestOption {
  id: string;
  label: string;
}

const AREA_OF_INTEREST_OPTIONS: AreaOfInterestOption[] = [
  { id: "brand-design", label: "Brand & Design" },
  { id: "social-media", label: "Social Media" },
  { id: "website-building", label: "Websites" },
  { id: "ecommerce", label: "E-Commerce" },
  { id: "app-dev", label: "App Dev" },
  { id: "seo-performance", label: "SEO & Speed" },
  { id: "ai-content", label: "AI Content" },
  { id: "ai-systems", label: "AI Systems" },
];

export function ContactForm() {
  const [channel, setChannel] = useState<ContactDeliveryChannel>("whatsapp");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedInterestIds, setSelectedInterestIds] = useState<string[]>([]);
  const [projectBrief, setProjectBrief] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSelectChannel = (nextChannel: ContactDeliveryChannel) => {
    setChannel(nextChannel);
    setConfirmationMessage(null);
    setErrorMessage(null);
  };

  const handleToggleInterest = (interestId: string) => {
    setSelectedInterestIds((prev) =>
      prev.includes(interestId)
        ? prev.filter((item) => item !== interestId)
        : [...prev, interestId],
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const selectedInterestLabels = AREA_OF_INTEREST_OPTIONS.filter((option) =>
      selectedInterestIds.includes(option.id),
    ).map((option) => option.label);

    try {
      const result = await submitContactInquiry({
        channel,
        fullName: fullName.trim() || undefined,
        email: channel === "email" ? email.trim() : undefined,
        phoneNumber:
          channel === "email" && phoneNumber.trim()
            ? phoneNumber.trim()
            : undefined,
        selectedInterests: selectedInterestLabels,
        projectBrief: projectBrief.trim() || undefined,
      });
      setConfirmationMessage(result.confirmationMessage);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please reach out directly.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-surface p-6 sm:p-9 lg:p-10">
      {/* Top Form Channel Picker: WhatsApp (Default) vs Email */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
          Send Brief Via
        </span>

        <div
          role="tablist"
          aria-label="Contact delivery method"
          className="inline-flex rounded-full border border-border bg-canvas p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={channel === "whatsapp"}
            onClick={() => handleSelectChannel("whatsapp")}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors",
              channel === "whatsapp"
                ? "bg-accent text-accent-ink"
                : "text-ink-secondary hover:text-ink",
            )}
          >
            WhatsApp
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={channel === "email"}
            onClick={() => handleSelectChannel("email")}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors",
              channel === "email"
                ? "bg-accent text-accent-ink"
                : "text-ink-secondary hover:text-ink",
            )}
          >
            Email
          </button>
        </div>
      </div>

      {confirmationMessage ? (
        <div className="mt-8 rounded-2xl border border-border-strong bg-canvas p-7 sm:p-9">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            {channel === "whatsapp" ? "WhatsApp Ready" : "Sent"}
          </p>
          <p className="mt-3 text-xl font-medium leading-snug tracking-tight text-ink sm:text-2xl">
            {confirmationMessage}
          </p>
          <button
            type="button"
            onClick={() => {
              setConfirmationMessage(null);
              setProjectBrief("");
            }}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-strong bg-canvas px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-canvas"
          >
            <span>Send another brief</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-7 space-y-6">
          {/* Name + Email / Phone fields */}
          {channel === "email" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="sr-only">
                    Name
                  </label>
                  <Input
                    id="contact-name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Name (Optional)"
                    className="rounded-xl border border-border bg-canvas px-4 py-3.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="sr-only">
                    Email Address
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email Address *"
                    className="rounded-xl border border-border bg-canvas px-4 py-3.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-phone" className="sr-only">
                  Phone Number
                </label>
                <Input
                  id="contact-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  placeholder="Phone Number (Optional)"
                  className="rounded-xl border border-border bg-canvas px-4 py-3.5 text-sm"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="contact-name" className="sr-only">
                Name
              </label>
              <Input
                id="contact-name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Name (Optional)"
                className="rounded-xl border border-border bg-canvas px-4 py-3.5 text-sm"
              />
            </div>
          )}

          {/* Compact Area of Interest Pills */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              Area of Interest (Optional)
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {AREA_OF_INTEREST_OPTIONS.map((option) => {
                const isSelected = selectedInterestIds.includes(option.id);

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleInterest(option.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors",
                      isSelected
                        ? "border-border-strong bg-accent text-accent-ink"
                        : "border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Project Brief */}
          <div>
            <label htmlFor="project-brief" className="sr-only">
              Project Brief
            </label>
            <Textarea
              id="project-brief"
              rows={4}
              value={projectBrief}
              onChange={(event) => setProjectBrief(event.target.value)}
              placeholder="Project brief — scope, timeline, and goals (Optional)"
              className="rounded-2xl border border-border bg-canvas px-4 py-3.5 text-sm"
            />
          </div>

          {errorMessage && (
            <p className="font-mono text-xs text-ink">{errorMessage}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85 disabled:pointer-events-none disabled:opacity-45"
          >
            {isSubmitting
              ? "Sending..."
              : channel === "whatsapp"
                ? "Continue on WhatsApp"
                : "Send Message"}
          </button>
        </form>
      )}
    </div>
  );
}