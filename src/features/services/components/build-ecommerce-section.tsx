"use client";

import { useEffect, useRef } from "react";
import { StickyEditorialShowcase } from "@/components/shared/sticky-editorial-showcase";
import { CommerceFlowCanvas } from "./commerce-flow-canvas";

const ECOMMERCE_VIDEO_SRC = "/assets/media/eccommerce.mp4";

const ECOMMERCE_CHAPTERS = [
  {
    index: "01",
    heading: "Every extra click costs revenue.",
    body: "Lean, instant storefronts where browsing, variant selection, and checkout feel effortless on every device.",
  },
  {
    index: "02",
    heading: "Clean handover or full TPLA stewardship.",
    body: "Take full internal ownership at launch, or retain our team to operate the storefront alongside you.",
  },
  {
    index: "03",
    heading: "Ongoing merchandising and conversion tuning.",
    body: "Catalog updates, seasonal drops, inventory syncs, and checkout testing built to compound revenue.",
  },
] as const;

function EcommerceAmbientVideo() {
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
      src={ECOMMERCE_VIDEO_SRC}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      disablePictureInPicture
      aria-label="Ambient preview of high-velocity e-commerce storefront craft"
      className="pointer-events-none block h-full w-full object-cover select-none grayscale contrast-110"
    />
  );
}

export function BuildEcommerceSection() {
  return (
    <StickyEditorialShowcase
      ariaLabel="E-Commerce Storefronts and Managed Operations With The Philip Lensheer Agency"
      eyebrow="02 · E-Commerce Storefronts"
      heading="Storefronts built to convert—and optionally operated by us."
      lead="High-velocity storefronts tailored to your catalog, with optional ongoing management, drops, and conversion tuning."
      chapters={ECOMMERCE_CHAPTERS}
      ctaPrompt="Launch a storefront or hand over daily store operations?"
      ctaLabel="Start an E-Commerce Project"
      ctaHref="/contact?branch=build&track=ecommerce"
      desktopVisualSide="left"
      mobileLayout="sticky-overlap"
      mobileVisualSide="right"
      mobileTextDissolvePct={20}
      mobileMediaMode="media"
      mobileTileClassName="sticky top-4 flex aspect-square h-auto w-[69%] max-w-[345px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ink shadow-md"
      renderMobileMedia={() => <EcommerceAmbientVideo />}
      renderVisual={({ scrollYProgress }) => (
        <CommerceFlowCanvas
          progress={scrollYProgress}
          className="h-full w-full"
        />
      )}
    />
  );
}