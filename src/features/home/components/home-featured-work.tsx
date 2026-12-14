"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useInView } from "motion/react";
import {
  AsymmetricMediaSlider,
  type AsymmetricMediaSlideItem,
} from "@/components/shared/asymmetric-media-slider";
import { SectionHeader } from "@/components/shared/section-header";
import type { Project } from "@/features/work";
import { cn } from "@/utils/cn";

interface HomeFeaturedWorkProps {
  projects: Project[];
}

const PORTRAIT_MEDIA_BY_SLUG: Record<
  string,
  { imageUrl: string; monogram: string; isDarkSurface?: boolean }
> = {
  "kestrel-commerce-engine": {
    imageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80",
    monogram: "K",
    isDarkSurface: false,
  },
  "monolith-editorial-rebrand": {
    imageUrl:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
    monogram: "M",
    isDarkSurface: true,
  },
  "veridian-agentic-ops": {
    imageUrl:
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=900&q=80",
    monogram: "V",
    isDarkSurface: true,
  },
};

function getProjectCardVisual(project: Project, index: number) {
  const mapped = PORTRAIT_MEDIA_BY_SLUG[project.slug];
  if (mapped) {
    return mapped;
  }

  const label = project.clientName || project.title || "P";

  return {
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
    monogram: label.charAt(0).toUpperCase(),
    isDarkSurface: index % 2 === 1,
  };
}

export function HomeFeaturedWork({ projects }: HomeFeaturedWorkProps) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });

  const slideItems = useMemo<AsymmetricMediaSlideItem[]>(
    () =>
      projects.map((project, index) => {
        const visual = getProjectCardVisual(project, index);

        return {
          id: project.id,
          badgeLabel: `${String(index + 1).padStart(2, "0")} / ${project.year}`,
          title: `${project.clientName} — ${project.title}`,
          subtitle: project.summary,
          actionLabel: `View ${project.clientName}`,
          renderMedia: () => (
            <div
              className={cn(
                "relative h-full w-full overflow-hidden",
                visual.isDarkSurface ? "bg-ink" : "bg-surface-elevated",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={visual.imageUrl}
                alt={`${project.clientName} — ${project.title}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />

              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span
                  className={cn(
                    "select-none text-5xl font-semibold tracking-tighter sm:text-6xl",
                    visual.isDarkSurface
                      ? "text-canvas drop-shadow-sm"
                      : "text-ink",
                  )}
                >
                  {visual.monogram}
                </span>
              </div>
            </div>
          ),
        };
      }),
    [projects],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Recent Engagements"
      className="overflow-hidden border-b border-border bg-canvas py-28"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <motion.div
            initial={false}
            animate={{
              opacity: isInView ? 1 : 0,
              y: isInView ? 0 : 48,
              scaleY: isInView ? 1 : 0.85,
            }}
            transition={{
              duration: 0.78,
              delay: 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "bottom left" }}
            className="will-change-transform"
          >
            <SectionHeader
              eyebrow="Selected Work"
              title="Recent Engagements"
            />
          </motion.div>

          <motion.div
            initial={false}
            animate={{
              opacity: isInView ? 1 : 0,
              y: isInView ? 0 : 36,
              scaleY: isInView ? 1 : 0.85,
            }}
            transition={{
              duration: 0.75,
              delay: isInView ? 0.14 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "bottom right" }}
            className="will-change-transform"
          >
            <Link
              href="/our-work"
              className="font-mono text-xs uppercase tracking-widest text-ink underline-offset-4 hover:underline"
            >
              View All Work →
            </Link>
          </motion.div>
        </div>

        <motion.div
          initial={false}
          animate={{
            opacity: isInView ? 1 : 0,
            y: isInView ? 0 : 64,
            scaleY: isInView ? 1 : 0.9,
          }}
          transition={{
            duration: 0.85,
            delay: isInView ? 0.22 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformOrigin: "bottom center" }}
          className="will-change-transform"
        >
          <AsymmetricMediaSlider
            items={slideItems}
            ariaLabel="Recent Engagements Slider"
            showPerCardMeta
            hideCardSubtitle
            onCardAction={(_, index) => {
              const targetProject = projects[index];
              if (targetProject) {
                router.push(`/our-work/${targetProject.slug}`);
              }
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}