"use client";

import { useEffect, useRef } from "react";
import {
  EditorialStageShowcase,
  type EditorialHeadlineLine,
  type EditorialStageSlide,
} from "@/components/shared/editorial-stage-showcase";
import { SocialHurtleStage } from "./social-hurtle-stage";

const SOCIAL_LIVE_VIDEO_SRC = "/assets/media/social.mp4";

const SOCIAL_HEADLINE_LINES: readonly EditorialHeadlineLine[] = [
  "WE UNDERSTAND",
  "HANDLING MULTIPLE",
  "SOCIAL ACCOUNTS",
  { text: "FOR YOUR BRAND", isMuted: true },
  "CAN BE HARD",
  "TO SUSTAIN",
];

const SOCIAL_CAPABILITY_SLIDES: readonly EditorialStageSlide[] = [
  {
    index: "01",
    label: "Account Management",
    heading: "End-to-end daily stewardship across every active channel.",
    body: "Here at TPLA, we take full operational ownership of your brand's social presence—managing publishing cadences, community engagement, and cross-platform consistency so your team never drops momentum.",
  },
  {
    index: "02",
    label: "Performance Reporting",
    heading: "Clear, decision-grade reporting tied to real audience growth.",
    body: "We translate raw reach, retention, and conversion metrics into concise executive reports—showing what resonated, where attention compounded, and what we are sharpening next.",
  },
  {
    index: "03",
    label: "Growth Strategy",
    heading: "Channel-specific positioning built to reach a wider audience.",
    body: "Every platform rewards a distinct rhythm. We architect tailored growth roadmaps, campaign hooks, and distribution loops engineered to introduce your brand to high-intent new audiences.",
  },
  {
    index: "04",
    label: "Editorial Content",
    heading: "Cohesive visual and written storytelling crafted to hold attention.",
    body: "From short-form motion direction to sharp editorial copywriting, we produce on-brand content systems that elevate authority and turn passive scrollers into lasting advocates.",
  },
];

function SocialAmbientVideo() {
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
    <div className="relative w-full overflow-hidden rounded-sm [mask-image:radial-gradient(ellipse_88%_88%_at_50%_50%,black_62%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_88%_88%_at_50%_50%,black_62%,transparent_100%)]">
      <video
        ref={videoRef}
        src={SOCIAL_LIVE_VIDEO_SRC}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-label="Ambient editorial preview of brand social media direction"
        className="pointer-events-none block h-auto w-full scale-[1.03] select-none grayscale contrast-110"
      />
    </div>
  );
}

export function SocialMediaSection() {
  return (
    <EditorialStageShowcase
      ariaLabel="Social Media Handling With The Philip Lensheer Agency"
      eyebrow="03 · Social Media Handling · Partner With TPLA"
      headlineLines={SOCIAL_HEADLINE_LINES}
      topMedia={<SocialAmbientVideo />}
      isTopMediaFeathered={false}
      topMediaWrapperClassName="w-full max-w-sm md:mr-auto md:w-[44%] md:max-w-none lg:w-[40%]"
      stage={<SocialHurtleStage />}
      subheading="Here at TPLA, we handle your socials—backed by reporting, strategy, and content built to reach a wider audience."
      subEyebrow="Full-Service Social Stewardship · TPLA"
      slides={SOCIAL_CAPABILITY_SLIDES}
      slidesAriaLabel="TPLA Social Media Handling Pillars"
      ctaPrompt="Ready to hand off your social channels to a dedicated team?"
      ctaLabel="Explore Social Media Management"
      ctaHref="/contact"
      tone="dark"
    />
  );
}