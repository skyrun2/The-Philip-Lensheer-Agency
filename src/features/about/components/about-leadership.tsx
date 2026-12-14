"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AsymmetricMediaSlider,
  type AsymmetricMediaSlideItem,
} from "@/components/shared/asymmetric-media-slider";
import { EditorialReveal } from "@/components/shared/editorial-reveal";
import { cn } from "@/utils/cn";

export interface LeadershipSocialLink {
  platform: "linkedin" | "x" | "github" | "dribbble";
  label: string;
  url: string;
}

export interface LeadershipMember {
  id: string;
  name: string;
  role: string;
  branchTag: string;
  imageUrl: string;
  objectPosition?: string;
  bio: string;
  focusAreas: string[];
  basedIn: string;
  socials: LeadershipSocialLink[];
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
    basedIn: "Lagos, Nigeria",
    socials: [
      { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com" },
      { platform: "x", label: "X", url: "https://x.com" },
      { platform: "github", label: "GitHub", url: "https://github.com" },
    ],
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
    basedIn: "Kent, England",
    socials: [
      { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com" },
      { platform: "x", label: "X", url: "https://x.com" },
      { platform: "dribbble", label: "Dribbble", url: "https://dribbble.com" },
    ],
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
    basedIn: "London, England",
    socials: [
      { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com" },
      { platform: "github", label: "GitHub", url: "https://github.com" },
      { platform: "x", label: "X", url: "https://x.com" },
    ],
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
    focusAreas: ["Websites", "Product Design", "Motion Choreography"],
    basedIn: "Amsterdam, Netherlands",
    socials: [
      { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com" },
      { platform: "dribbble", label: "Dribbble", url: "https://dribbble.com" },
      { platform: "x", label: "X", url: "https://x.com" },
    ],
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
    basedIn: "Makurdi, Nigeria",
    socials: [
      { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com" },
      { platform: "x", label: "X", url: "https://x.com" },
      { platform: "github", label: "GitHub", url: "https://github.com" },
    ],
  },
];

function SocialIcon({ platform }: { platform: LeadershipSocialLink["platform"] }) {
  switch (platform) {
    case "linkedin":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
        >
          <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
        </svg>
      );
    case "x":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "github":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      );
    case "dribbble":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4 w-4"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm6.605 4.61a8.502 8.502 0 011.93 5.314c-.281-.054-3.101-.629-5.943-.271-.065-.141-.12-.293-.184-.445a25.416 25.416 0 00-.564-1.236c3.145-1.28 4.577-3.124 4.761-3.362zM12 3.475c2.17 0 4.154.813 5.662 2.148-.152.216-1.443 1.941-4.48 3.08-1.399-2.57-2.95-4.675-3.189-5A8.687 8.687 0 0112 3.475zm-3.633.803a53.896 53.896 0 013.167 4.935c-3.992 1.063-7.517 1.04-7.896 1.04a8.581 8.581 0 014.729-5.975zM3.453 12.01v-.26c.37.01 4.512.065 8.775-1.215.25.477.477.965.694 1.453-.109.033-.228.065-.336.098-4.404 1.42-6.747 5.303-6.942 5.629a8.522 8.522 0 01-2.19-5.705zM12 20.547a8.482 8.482 0 01-5.239-1.8c.152-.315 1.888-3.656 6.703-5.337.022-.01.033-.01.054-.022a35.318 35.318 0 011.823 6.475 8.4 8.4 0 01-3.341.684zm4.761-1.465c-.086-.52-.542-3.015-1.659-6.084 2.679-.423 5.022.271 5.314.369a8.468 8.468 0 01-3.655 5.715z" />
        </svg>
      );
  }
}

export function AboutLeadership() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [transitionStage, setTransitionStage] = useState<
    "idle" | "out-next" | "out-prev" | "in-next" | "in-prev"
  >("idle");
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const switchTimeoutRef = useRef<number | null>(null);
  const switchRafRef = useRef<number | null>(null);

  const openMemberDrawer = useCallback((index: number) => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    if (switchTimeoutRef.current !== null) {
      window.clearTimeout(switchTimeoutRef.current);
      switchTimeoutRef.current = null;
    }
    if (switchRafRef.current !== null) {
      window.cancelAnimationFrame(switchRafRef.current);
      switchRafRef.current = null;
    }
    setTransitionStage("idle");
    setSelectedIndex(index);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "auto" });
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setIsDrawerOpen(true);
      });
    });
  }, []);

  const closeMemberDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => {
      setSelectedIndex(null);
      setTransitionStage("idle");
      closeTimeoutRef.current = null;
    }, 360);
  }, []);

  const switchMemberWithTransition = useCallback(
    (direction: "next" | "prev") => {
      if (selectedIndex === null) return;
      if (switchTimeoutRef.current !== null) {
        window.clearTimeout(switchTimeoutRef.current);
        switchTimeoutRef.current = null;
      }
      if (switchRafRef.current !== null) {
        window.cancelAnimationFrame(switchRafRef.current);
        switchRafRef.current = null;
      }

      setTransitionStage(direction === "next" ? "out-next" : "out-prev");

      switchTimeoutRef.current = window.setTimeout(() => {
        const delta = direction === "next" ? 1 : -1;
        const targetIndex =
          (selectedIndex + delta + LEADERSHIP_TEAM.length) %
          LEADERSHIP_TEAM.length;
        setSelectedIndex(targetIndex);
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({ top: 0, behavior: "auto" });
        }
        setTransitionStage(direction === "next" ? "in-next" : "in-prev");

        switchRafRef.current = window.requestAnimationFrame(() => {
          switchRafRef.current = window.requestAnimationFrame(() => {
            setTransitionStage("idle");
            switchRafRef.current = null;
          });
        });
        switchTimeoutRef.current = null;
      }, 190);
    },
    [selectedIndex],
  );

  const handleAdvanceNextMember = useCallback(() => {
    switchMemberWithTransition("next");
  }, [switchMemberWithTransition]);

  const handlePreviousMember = useCallback(() => {
    switchMemberWithTransition("prev");
  }, [switchMemberWithTransition]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMemberDrawer();
      } else if (event.key === "ArrowRight") {
        handleAdvanceNextMember();
      } else if (event.key === "ArrowLeft") {
        handlePreviousMember();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    closeMemberDrawer,
    handleAdvanceNextMember,
    handlePreviousMember,
    selectedIndex,
  ]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current !== null) {
        window.clearTimeout(closeTimeoutRef.current);
      }
      if (switchTimeoutRef.current !== null) {
        window.clearTimeout(switchTimeoutRef.current);
      }
      if (switchRafRef.current !== null) {
        window.cancelAnimationFrame(switchRafRef.current);
      }
    };
  }, []);

  const selectedMember =
    selectedIndex !== null ? (LEADERSHIP_TEAM[selectedIndex] ?? null) : null;
  const previousMember =
    selectedIndex !== null
      ? (LEADERSHIP_TEAM[
          (selectedIndex - 1 + LEADERSHIP_TEAM.length) % LEADERSHIP_TEAM.length
        ] ?? null)
      : null;
  const nextMember =
    selectedIndex !== null
      ? (LEADERSHIP_TEAM[(selectedIndex + 1) % LEADERSHIP_TEAM.length] ?? null)
      : null;

  const slideItems: AsymmetricMediaSlideItem[] = LEADERSHIP_TEAM.map(
    (member) => ({
      id: member.id,
      badgeLabel: member.role,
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
            <EditorialReveal direction="left" distancePx={26}>
              <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                Our Team
              </p>
            </EditorialReveal>
          </div>

          <div className="lg:col-span-9">
            <EditorialReveal direction="left" distancePx={32} delaySeconds={0.08}>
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
            </EditorialReveal>
          </div>
        </div>
      </div>

      {/* Leadership Asymmetric Slide: full-bleed on mobile with centered hero & 10% side peeks */}
      <div className="w-full md:mx-auto md:max-w-(--spacing-container) md:px-6 lg:px-12">
        <EditorialReveal delaySeconds={0.18} className="mt-16 lg:mt-24">
          <AsymmetricMediaSlider
            items={slideItems}
            ariaLabel="Leadership team carousel"
            hideControlsBar
            hideBadgeArrow
            hideCardBorder
            mobileCenteredPeek
            cardRoundedClassName="rounded-xl"
            showPerCardMeta
            onCardFocusComplete={(_item, idx) => {
              openMemberDrawer(idx);
            }}
            onCardAction={(_item, idx) => {
              openMemberDrawer(idx);
            }}
          />
        </EditorialReveal>
      </div>

      {/* Right-Wall Slide-Over Profile Drawer */}
      {selectedMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leader-bio-title"
          onClick={closeMemberDrawer}
          className={cn(
            "fixed inset-0 z-50 flex justify-end bg-ink/50 backdrop-blur-xs transition-opacity duration-300 ease-out",
            isDrawerOpen ? "opacity-100" : "opacity-0",
          )}
        >
          <aside
            onClick={(event) => event.stopPropagation()}
            className={cn(
              "relative flex h-full w-full flex-col border-l border-border-strong bg-canvas shadow-2xl transition-transform duration-350 ease-out md:max-w-lg lg:max-w-xl",
              isDrawerOpen ? "translate-x-0" : "translate-x-full",
            )}
          >
            {/* Fixed Top Controls Bar: Previous & Next Arrows + Close X */}
            <div className="flex shrink-0 items-center justify-between border-b border-border bg-canvas px-6 py-4 sm:px-8">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePreviousMember}
                  aria-label={
                    previousMember
                      ? `Previous profile: ${previousMember.name}`
                      : "Previous profile"
                  }
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
                >
                  ←
                </button>

                <button
                  type="button"
                  onClick={handleAdvanceNextMember}
                  aria-label={
                    nextMember
                      ? `Next profile: ${nextMember.name}`
                      : "Next profile"
                  }
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
                >
                  →
                </button>
              </div>

              <button
                type="button"
                onClick={closeMemberDrawer}
                aria-label="Close profile panel"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-xs text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-8 sm:px-8 sm:py-10"
            >
              <div
                className={cn(
                  transitionStage === "idle"
                    ? "translate-x-0 opacity-100 transition-all duration-300 ease-out"
                    : transitionStage === "out-next"
                      ? "-translate-x-5 opacity-0 transition-all duration-200 ease-in"
                      : transitionStage === "out-prev"
                        ? "translate-x-5 opacity-0 transition-all duration-200 ease-in"
                        : transitionStage === "in-next"
                          ? "translate-x-5 opacity-0 transition-none"
                          : "-translate-x-5 opacity-0 transition-none",
                )}
              >
              {/* Image on top */}
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-surface-elevated">
                <img
                  src={selectedMember.imageUrl}
                  alt={`${selectedMember.name} — ${selectedMember.role}`}
                  className={cn(
                    "h-full w-full object-cover",
                    selectedMember.objectPosition ?? "object-center",
                  )}
                />
              </div>

              {/* Name & Role below */}
              <div className="mt-7">
                <h3
                  id="leader-bio-title"
                  className="text-2xl font-medium tracking-tight text-ink sm:text-3xl"
                >
                  {selectedMember.name}
                </h3>
                <p className="mt-1 text-base text-ink-secondary">
                  {selectedMember.role}
                </p>
              </div>

              {/* Write up */}
              <p className="mt-6 text-base leading-relaxed text-ink-secondary">
                {selectedMember.bio}
              </p>

              {/* Metadata Grid: Focus, Based, Socials */}
              <div className="mt-8 space-y-6 border-t border-border pt-7">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                    Focus
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-ink">
                    {selectedMember.focusAreas.join(", ")}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                    Based
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-ink">
                    {selectedMember.basedIn}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                    Contact
                  </p>
                  <div className="mt-2.5 flex items-center gap-2.5">
                    {selectedMember.socials.map((social) => (
                      <a
                        key={social.platform}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${selectedMember.name} on ${social.label}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
                      >
                        <SocialIcon platform={social.platform} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Circular Next Profile Section */}
              {nextMember && (
                <div className="mt-12 border-t border-border pt-8">
                  <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
                    Next
                  </p>
                  <button
                    type="button"
                    onClick={handleAdvanceNextMember}
                    aria-label={`View next profile: ${nextMember.name}`}
                    className="group mt-3 flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-surface p-3.5 text-left transition-transform duration-300 ease-out hover:scale-[1.015]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-elevated">
                        <img
                          src={nextMember.imageUrl}
                          alt={nextMember.name}
                          className={cn(
                            "h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]",
                            nextMember.objectPosition ?? "object-center",
                          )}
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-base font-medium tracking-tight text-ink">
                          {nextMember.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-secondary">
                          {nextMember.role}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-canvas font-mono text-sm text-ink"
                    >
                      →
                    </span>
                  </button>
                </div>
              )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}