"use client";

import { useState } from "react";
import type { ContactSubmissionKind } from "../types/contact-types";
import { ContactChannels } from "./contact-channels";
import { ContactForm } from "./contact-form";
import { ContactHero } from "./contact-hero";

export function ContactOverview() {
  const [activeTab, setActiveTab] =
    useState<ContactSubmissionKind>("project");

  return (
    <>
      <ContactHero activeTab={activeTab} onSelectTab={setActiveTab} />

      <section
        id="contact-inquiry-desk"
        aria-label="Contact Channels and Inquiry Form"
        className="mx-auto max-w-(--spacing-container) px-6 py-24 lg:px-12"
      >
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <ContactChannels />
          </div>

          <div className="lg:col-span-7">
            <ContactForm activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
        </div>
      </section>
    </>
  );
}