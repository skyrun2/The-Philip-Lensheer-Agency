"use client";

import { useEffect, useRef } from "react";
import {
  EditorialStageShowcase,
  type EditorialHeadlineLine,
  type EditorialStageSlide,
} from "@/components/shared/editorial-stage-showcase";

const CONTENT_LIVE_VIDEO_SRC =
  "https://videos.pexels.com/video-files/3129957/3129957-uhd_2560_1440_25fps.mp4";
const CONTENT_PIPELINE_VIDEO_SRC = "/assets/media/ai-content.mp4";

const CONTENT_HEADLINE_LINES: readonly EditorialHeadlineLine[] = [
  "WE UNDERSTAND",
  "SCALING DAILY",
  "BRAND CONTENT",
  { text: "WITHOUT LOSING", isMuted: true },
  "YOUR IDENTITY",
  "IS HARD TO KEEP",
];

const CONTENT_CAPABILITY_SLIDES: readonly EditorialStageSlide[] = [
  {
    index: "01",
    label: "Brand-Locked Voice",
    heading: "Custom models calibrated strictly to your guidelines and tone.",
    body: "Here at TPLA, we anchor every generative pipeline to your brand book, visual tokens, and verbal rules—eliminating generic AI drift so every output reads and looks unmistakably yours.",
  },
  {
    index: "02",
    label: "Visual & Motion Synthesis",
    heading: "Campaign art direction and product visuals generated at scale.",
    body: "We engineer repeatable visual workflows for editorial key art, product staging, and motion assets—delivering studio-grade consistency across launches without bottlenecking production.",
  },
  {
    index: "03",
    label: "Multi-Channel Systems",
    heading: "One strategic brief expanded into cohesive cross-platform assets.",
    body: "Transform a single core narrative into tailored campaign copy, social carousels, landing page variants, and localized creative—shipped in hours instead of multi-week agency cycles.",
  },
  {
    index: "04",
    label: "Editorial Guardrails",
    heading: "Human-in-the-loop quality gates built for executive standards.",
    body: "Automation handles high-volume variation while senior creative direction governs taste, compliance, and final polish—compounding output velocity without compromising authority.",
  },
];

interface ContentAmbientVideoProps {
  src: string;
  ariaLabel: string;
}

function ContentAmbientVideo({ src, ariaLabel }: ContentAmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      video.pause();
      return;
    }

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Ignore autoplay rejection if browser power-saving defers playback
      });
    }
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      disablePictureInPicture
      aria-label={ariaLabel}
      className="pointer-events-none block h-full w-full scale-[1.03] object-cover select-none"
    />
  );
}

function ContentPipelineStage() {
  return (
    <div className="relative aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-sm sm:max-w-[340px] [mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,black_66%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,black_66%,transparent_100%)]">
      <ContentAmbientVideo
        src={CONTENT_PIPELINE_VIDEO_SRC}
        ariaLabel="Ambient preview of TPLA AI content generation pipeline"
      />
    </div>
  );
}

export function AutomateContentSection() {
  return (
    <EditorialStageShowcase
      ariaLabel="AI Content Generation Systems With The Philip Lensheer Agency"
      eyebrow="01 · AI Content Systems · Partner With TPLA"
      headlineLines={CONTENT_HEADLINE_LINES}
      topMedia={
        <ContentAmbientVideo
          src={CONTENT_LIVE_VIDEO_SRC}
          ariaLabel="Ambient preview of generative AI content synthesis"
        />
      }
      topMediaWrapperClassName="w-full md:mr-auto md:w-[56%] md:max-w-none lg:w-[54%]"
      stage={<ContentPipelineStage />}
      subheading="Here at TPLA, we build AI content systems—trained on your voice, governed by taste, and engineered for velocity."
      subEyebrow="Brand-Locked Creative Engines · TPLA"
      slides={CONTENT_CAPABILITY_SLIDES}
      slidesAriaLabel="TPLA AI Content Systems Pillars"
      ctaPrompt="Ready to deploy a custom brand content engine?"
      ctaLabel="Build a Content Pipeline"
      ctaHref="/contact?branch=automate&track=content-systems"
      tone="light"
    />
  );
}