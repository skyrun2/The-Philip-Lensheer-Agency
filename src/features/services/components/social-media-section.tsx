"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SocialHurtleStage } from "./social-hurtle-stage";

const SOCIAL_LIVE_VIDEO_SRC = "/assets/media/social.mp4";
const SLIDE_AUTO_ADVANCE_MS = 6500;

const SOCIAL_CAPABILITY_SLIDES = [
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
] as const;

export function SocialMediaSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const totalSlides = SOCIAL_CAPABILITY_SLIDES.length;
  const currentSlide =
    SOCIAL_CAPABILITY_SLIDES[activeSlideIndex] ?? SOCIAL_CAPABILITY_SLIDES[0];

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

  useEffect(() => {
    if (!isAutoPlaying) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const intervalId = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % totalSlides);
    }, SLIDE_AUTO_ADVANCE_MS);

    return () => window.clearInterval(intervalId);
  }, [isAutoPlaying, totalSlides]);

  const handleSelectSlide = (index: number) => {
    setActiveSlideIndex(index);
    setIsAutoPlaying(false);
  };

  const handlePreviousSlide = () => {
    setActiveSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    setIsAutoPlaying(false);
  };

  const handleNextSlide = () => {
    setActiveSlideIndex((prev) => (prev + 1) % totalSlides);
    setIsAutoPlaying(false);
  };

  return (
    <section
      aria-label="Social Media Handling With The Philip Lensheer Agency"
      className="relative overflow-hidden border-b border-canvas/15 bg-[#404040] py-24 text-canvas sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <p className="mb-10 font-mono text-xs uppercase tracking-[0.22em] text-canvas/65">
          Social Media Handling · Partner With TPLA
        </p>

        {/* Part 1: Portrait video on the left/center with feathered borders, right-aligned stacked text overlapping across it */}
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-end">
          <div className="relative z-10 w-full max-w-sm md:mr-auto md:w-[44%] md:max-w-none lg:w-[40%]">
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
          </div>

          <div className="relative z-20 -mt-20 w-full text-right md:mt-0 md:-ml-[28%] md:w-[74%] lg:-ml-[26%] lg:w-[72%]">
            <h2 className="flex flex-col items-end font-sans text-[clamp(2rem,5.35vw,4.75rem)] font-medium uppercase leading-[0.94] tracking-[-0.03em] text-canvas drop-shadow-[0_2px_22px_rgba(0,0,0,0.55)]">
              <span>WE UNDERSTAND</span>
              <span>HANDLING MULTIPLE</span>
              <span>SOCIAL ACCOUNTS</span>
              <span className="text-canvas/25">FOR YOUR BRAND</span>
              <span>CAN BE HARD</span>
              <span>TO SUSTAIN</span>
            </h2>
          </div>
        </div>

        {/* Part 2: Monochrome Social Hurtle Stage (Left) + Auto/Manual 4-Slide Editorial Deck & Independent CTA (Right) */}
        <div className="mt-24 pt-12 md:mt-32 md:grid md:grid-cols-12 md:items-center md:gap-10 md:pt-16 lg:gap-16">
          {/* Left Column: Monochrome Social Platform Hurtle Animation */}
          <div className="flex justify-center md:col-span-6 md:justify-start">
            <SocialHurtleStage />
          </div>

          {/* Right Column: Compact 4-Slide Capability Deck + Independent General CTA */}
          <div className="mt-14 md:col-span-6 md:mt-0">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-canvas/65">
              Full-Service Social Stewardship · TPLA
            </p>

            <h3 className="mt-4 font-sans text-3xl font-medium leading-[1.1] tracking-tight text-canvas sm:text-4xl lg:text-[2.75rem]">
              Here at TPLA, we handle your socials—backed by reporting,
              strategy, and content built to reach a wider audience.
            </h3>

            {/* Interactive 4-Slide Deck Container */}
            <div
              aria-roledescription="carousel"
              aria-label="TPLA Social Media Handling Pillars"
              className="mt-10"
            >
              {/* Active Slide Viewport — Fixed minimum height prevents vertical layout shift */}
              <div
                key={currentSlide.index}
                role="tabpanel"
                aria-label={`${currentSlide.index} ${currentSlide.label}`}
                className="min-h-[168px] animate-quote-wave-in sm:min-h-[152px]"
              >
                <div className="flex items-center gap-3 font-mono text-xs tracking-widest text-canvas/55">
                  <span>({currentSlide.index})</span>
                  <span>/</span>
                  <span className="uppercase">{currentSlide.label}</span>
                </div>

                <h4 className="mt-3 font-sans text-xl font-medium leading-snug tracking-tight text-canvas sm:text-2xl">
                  {currentSlide.heading}
                </h4>

                <p className="mt-3 max-w-xl text-base leading-relaxed text-canvas/75">
                  {currentSlide.body}
                </p>
              </div>

              {/* Manual Slide Controls & Play/Pause Toggle */}
              <div className="mt-6 flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePreviousSlide}
                    aria-label="Previous slide"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-canvas/85 transition-colors hover:bg-canvas hover:text-ink"
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    aria-label="Next slide"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-canvas/85 transition-colors hover:bg-canvas hover:text-ink"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((prev) => !prev)}
                    aria-label={isAutoPlaying ? "Pause slides" : "Play slides"}
                    className="ml-1 inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 font-mono text-[11px] uppercase tracking-widest text-canvas/85 transition-colors hover:bg-canvas hover:text-ink"
                  >
                    {isAutoPlaying ? (
                      <>
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <rect x="6" y="4" width="4" height="16" rx="1" />
                          <rect x="14" y="4" width="4" height="16" rx="1" />
                        </svg>
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M8 5.14v14l11-7-11-7z" />
                        </svg>
                        <span>Play</span>
                      </>
                    )}
                  </button>
                </div>

                <span className="font-mono text-xs tracking-widest text-canvas/60">
                  {currentSlide.index} / 0{totalSlides}
                </span>
              </div>
            </div>

            {/* Independent General Social Media Handling CTA */}
            <div className="mt-10 pt-2">
              <p className="font-mono text-xs uppercase tracking-widest text-canvas/60">
                Ready to hand off your social channels to a dedicated team?
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2.5 rounded-full bg-canvas px-6 py-3.5 text-sm font-medium tracking-tight text-ink transition-opacity hover:opacity-85"
                >
                  <span>Explore Social Media Management</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}