"use client";

import { useEffect, useRef } from "react";
import {
  EditorialStageShowcase,
  type EditorialHeadlineLine,
  type EditorialStageSlide,
} from "@/components/shared/editorial-stage-showcase";
import { MobileTactileStage } from "./mobile-tactile-stage";

const MOBILE_LIVE_VIDEO_SRC = "/assets/media/mobile.mp4";

const MOBILE_HEADLINE_LINES: readonly EditorialHeadlineLine[] = [
  "GREAT PRODUCTS",
  "DON'T LIVE IN",
  "A BROWSER TAB",
  { text: "ALONE — THEY", isMuted: true },
  "BELONG IN",
  "YOUR USER'S HAND",
];

const MOBILE_CAPABILITY_SLIDES: readonly EditorialStageSlide[] = [
  {
    index: "01",
    label: "iOS & Android Craft",
    heading: "Native-caliber applications engineered for tactile precision.",
    body: "We build iOS and Android products with fluid 120fps motion, platform-authentic navigation, and responsive gesture physics—so your app feels native to the hardware in your customer’s hand.",
  },
  {
    index: "02",
    label: "Offline-First Sync",
    heading: "Instant local responsiveness even when connectivity drops.",
    body: "We architect local-first data layers, optimistic UI updates, and background synchronization so users never stare at blocking spinners on trains, flights, or weak cellular networks.",
  },
  {
    index: "03",
    label: "Backend & APIs",
    heading: "Secure authentication, real-time sockets, and payment rails.",
    body: "From biometric sign-in and push notification pipelines to Stripe/Apple Pay integration and scalable API backends, we engineer the complete production stack end-to-end.",
  },
  {
    index: "04",
    label: "Store Launch & Iteration",
    heading: "App Store & Google Play submission, telemetry, and rapid updates.",
    body: "We manage TestFlight beta cycles, App Store review compliance, crash-free monitoring, and over-the-air feature rollouts so your product keeps compounding post-launch.",
  },
];

function MobileAmbientVideo() {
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
      src={MOBILE_LIVE_VIDEO_SRC}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      disablePictureInPicture
      aria-label="Ambient editorial preview of mobile product interface craft"
      className="pointer-events-none block h-full w-full scale-[1.03] object-cover select-none grayscale contrast-110"
    />
  );
}

export function BuildMobileSection() {
  return (
    <EditorialStageShowcase
      ariaLabel="Mobile App Development With The Philip Lensheer Agency"
      eyebrow="03 · Mobile App Development · Partner With TPLA"
      headlineLines={MOBILE_HEADLINE_LINES}
      topMedia={<MobileAmbientVideo />}
      stage={<MobileTactileStage />}
      subheading="We design, engineer, and ship native-grade mobile apps built for daily retention."
      subEyebrow="iOS & Android Engineering · TPLA"
      slides={MOBILE_CAPABILITY_SLIDES}
      slidesAriaLabel="TPLA Mobile Development Pillars"
      ctaPrompt="Ready to bring your product to iOS and Android?"
      ctaLabel="Start a Mobile App Project"
      ctaHref="/contact?branch=build&track=mobile"
      tone="dark"
    />
  );
}