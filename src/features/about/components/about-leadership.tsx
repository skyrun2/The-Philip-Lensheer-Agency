"use client";

import { useState } from "react";
import {
  EditorialAsymmetricSlider,
  type EditorialAsymmetricSlideItem,
} from "@/components/shared/editorial-asymmetric-slider";
import { AGENCY_NAME } from "@/constants/app-constants";
import { cn } from "@/utils/cn";

export interface LeadershipMember {
  id: string;
  name: string;
  role: string;
  branchTag: string;
  imageUrl: string;
  objectPosition?: string;
  bio: string;
  focusAreas: string[];
}

const LEADERSHIP_TEAM: LeadershipMember[] = [
  {
    id: "leader-philip",
    name: "Philip Lensheer",
    role: "Founder & Principal Architect",
    branchTag: "01 / BUILD & SYSTEMS",
    imageUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&q=85",
    objectPosition: "object-[50%_20%]",
    bio: "Leads systems architecture, full-stack product engineering, and technical direction across flagship client engagements—ensuring every platform ships with clean domain boundaries and zero-drift maintainability.",
    focusAreas: ["Systems Architecture", "Next.js & TypeScript", "Product Strategy"],
  },
  {
    id: "leader-claire",
    name: "Claire Vance",
    role: "Partner, Brand & Identity",
    branchTag: "02 / BRAND & IDENTITY",
    imageUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=85",
    objectPosition: "object-[50%_18%]",
    bio: "Directs positioning, visual identity systems, and executive narrative for founders and category-defining organizations. Focused on typographic restraint and editorial clarity over fleeting trends.",
    focusAreas: ["Executive Positioning", "Visual Identity", "Editorial Direction"],
  },
  {
    id: "leader-marcus",
    name: "Marcus Sterling",
    role: "Director of Applied AI",
    branchTag: "03 / AUTOMATE & AI",
    imageUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85",
    objectPosition: "object-[50%_20%]",
    bio: "Architects domain-grounded retrieval systems, evaluation harnesses, and deterministic agent workflows that move teams from fragile AI prototypes into reliable production operations.",
    focusAreas: ["Grounded RAG Systems", "Agentic Workflows", "Evaluation & QA"],
  },
  {
    id: "leader-elena",
    name: "Elena Rostova",
    role: "Creative Director, Experience",
    branchTag: "04 / EXPERIENCE & MOTION",
    imageUrl:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=1000&q=85",
    objectPosition: "object-[50%_20%]",
    bio: "Bridges brand storytelling and interactive product design—crafting tactile interfaces, motion choreography, and cohesive design systems that feel effortless across web and mobile.",
    focusAreas: ["Interface Design", "Design Systems", "Motion Choreography"],
  },
  {
    id: "leader-david",
    name: "David Okafor",
    role: "Head of Platform & Growth",
    branchTag: "05 / SCALE & PERFORMANCE",
    imageUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=85",
    objectPosition: "object-[50%_18%]",
    bio: "Oversees Core Web Vitals optimization, headless commerce infrastructure, and technical search strategy so client platforms compound in speed, conversion, and organic reach.",
    focusAreas: ["Core Web Vitals", "Headless Commerce", "Technical SEO"],
  },
];

export function AboutLeadership() {
  const [selectedMember, setSelectedMember] = useState<LeadershipMember | null>(
    null,
  );

  const slideItems: EditorialAsymmetricSlideItem[] = LEADERSHIP_TEAM.map(
    (member) => ({
      id: member.id,
      badgeLabel: member.branchTag,
      title: member.name,
      subtitle: member.role,
      actionLabel: "Read bio",
      renderMedia: ({ isPrimary }) => (
        <img
          src={member.imageUrl}
          alt={`${member.name} — ${member.role}`}
          loading="lazy"
          draggable={false}
          className={cn(
            "h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04]",
            member.objectPosition ?? "object-center",
            isPrimary
              ? "grayscale-0 opacity-100"
              : "grayscale opacity-85 group-hover:grayscale-0 group-hover:opacity-100",
          )}
        />
      ),
    }),
  );

  return (
    <section
      aria-labelledby="about-leadership-heading"
      className="border-b border-border bg-canvas py-24 lg:py-32"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        {/* Top Two-Column Editorial Header matching reference */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-3">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
              Our Team
            </p>
          </div>

          <div className="lg:col-span-9">
            <h2
              id="about-leadership-heading"
              className="max-w-4xl text-3xl font-medium leading-[1.15] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]"
            >
              <span>The people behind the work.</span>{" "}
              <span className="text-ink-muted">
                One senior team of strategists, writers, designers and
                developers fluent in each other's craft.
              </span>
            </h2>
          </div>
        </div>

        {/* Leadership Asymmetric Slide (Uses the exact same circular asymmetric slider as Services) */}
        <div className="mt-16 lg:mt-24">
          <EditorialAsymmetricSlider
            items={slideItems}
            ariaLabel="Leadership team carousel"
            controlsLabel="Leadership"
            showPerCardMeta
            onCardAction={(_item, idx) => {
              setSelectedMember(LEADERSHIP_TEAM[idx] ?? null);
            }}
          />
        </div>
      </div>

      {/* Editorial Bio Drawer / Modal */}
      {selectedMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leader-bio-title"
          onClick={() => setSelectedMember(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-xl border border-border-strong bg-canvas p-6 shadow-2xl sm:p-10"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                  {selectedMember.branchTag} · {AGENCY_NAME}
                </p>
                <h3
                  id="leader-bio-title"
                  className="mt-2 text-2xl font-medium tracking-tight text-ink sm:text-3xl"
                >
                  {selectedMember.name}
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  {selectedMember.role}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close biography"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-xs text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                ✕
              </button>
            </div>

            <p className="mt-6 text-base leading-relaxed text-ink-secondary">
              {selectedMember.bio}
            </p>

            <div className="mt-6 border-t border-border pt-6">
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                Practice Focus
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedMember.focusAreas.map((area) => (
                  <span
                    key={area}
                    className="border border-border bg-surface px-3 py-1 font-mono text-[11px] text-ink"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}