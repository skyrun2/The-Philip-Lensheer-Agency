"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TwinCursorFillButtons } from "@/components/ui/twin-cursor-fill-buttons";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

type EntranceSide = "left" | "right";

interface TetheredImageConfig {
  id: string;
  src: string;
  alt: string;
  /** Which horizontal edge the image slides in from once the hero stage lands */
  enterFrom: EntranceSide;
  /** CSS positioning classes around the editorial typography */
  positionClassName: string;
  /** Size classes */
  sizeClassName: string;
  /** Base rest tilt in degrees */
  baseRotateDeg: number;
  /** Drift weight multiplier (higher = drifts further toward cursor within tether) */
  driftWeight: number;
  /** Maximum tether distance in px from rest anchor before snapping back */
  maxTetherPx: number;
  /** Radius in px where magnetic attraction & color reveal activate */
  influenceRadiusPx: number;
  /** Entrance stagger delay after stage lands */
  enterDelaySec: number;
}

const TETHERED_BUILD_IMAGES: readonly TetheredImageConfig[] = [
  {
    id: "brand",
    src: "/assets/img/brand.jpg",
    alt: "Brand identity and flagship web direction",
    enterFrom: "left",
    positionClassName:
      "left-[3%] top-[10%] sm:left-[6%] sm:top-[12%] lg:left-[8%] lg:top-[13%]",
    sizeClassName: "h-28 w-44 sm:h-36 sm:w-56 lg:h-44 lg:w-68",
    baseRotateDeg: -2,
    driftWeight: 0.12,
    maxTetherPx: 48,
    influenceRadiusPx: 1400,
    enterDelaySec: 0.12,
  },
  {
    id: "ecommerce",
    src: "/assets/img/eccomerce.jpg",
    alt: "High-converting e-commerce storefront experience",
    enterFrom: "right",
    positionClassName:
      "right-[4%] top-[8%] sm:right-[9%] sm:top-[9%] lg:right-[13%] lg:top-[10%]",
    sizeClassName: "h-24 w-40 sm:h-32 sm:w-52 lg:h-38 lg:w-60",
    baseRotateDeg: 1.5,
    driftWeight: 0.16,
    maxTetherPx: 56,
    influenceRadiusPx: 1450,
    enterDelaySec: 0.36,
  },
  {
    id: "mobile",
    src: "/assets/img/mobile.jpg",
    alt: "Native iOS and Android mobile application craft",
    enterFrom: "right",
    positionClassName:
      "right-[3%] bottom-[16%] sm:right-[7%] sm:bottom-[18%] lg:right-[9%] lg:bottom-[19%]",
    sizeClassName: "h-28 w-44 sm:h-36 sm:w-56 lg:h-44 lg:w-64",
    baseRotateDeg: 2,
    driftWeight: 0.09,
    maxTetherPx: 40,
    influenceRadiusPx: 1350,
    enterDelaySec: 0.6,
  },
  {
    id: "personal",
    src: "/assets/img/personal.jpg",
    alt: "Bespoke founder and personal platform engineering",
    enterFrom: "left",
    positionClassName:
      "left-[4%] bottom-[13%] sm:left-[8%] sm:bottom-[14%] lg:left-[11%] lg:bottom-[15%]",
    sizeClassName: "h-26 w-42 sm:h-34 sm:w-54 lg:h-40 lg:w-64",
    baseRotateDeg: -1.5,
    driftWeight: 0.14,
    maxTetherPx: 52,
    influenceRadiusPx: 1425,
    enterDelaySec: 0.84,
  },
] as const;

const HEADLINE_LINES = [
  { text: "Engineering products", muted: false },
  { text: "built from zero", muted: false },
  { text: "to market velocity.", muted: true },
] as const;

const RESURRECT_EASE = [0.22, 1, 0.36, 1] as const;

const TETHER_SPRING_CONFIG = {
  stiffness: 230,
  damping: 20,
  mass: 0.75,
} as const;

const PROXIMITY_SPRING_CONFIG = {
  stiffness: 180,
  damping: 24,
  mass: 0.6,
} as const;

interface TetheredImageCardProps {
  config: TetheredImageConfig;
  pointerX: number | null;
  pointerY: number | null;
  isInView: boolean;
}

function TetheredImageCard({
  config,
  pointerX,
  pointerY,
  isInView,
}: TetheredImageCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  // 0 = completely resting/muted, 1 = right on top of the image
  const targetProximity = useMotionValue(0);

  const springX = useSpring(targetX, TETHER_SPRING_CONFIG);
  const springY = useSpring(targetY, TETHER_SPRING_CONFIG);
  const proximity = useSpring(targetProximity, PROXIMITY_SPRING_CONFIG);

  // Subtle rotational torque proportional to horizontal tether pull
  const dynamicRotate = useTransform(
    springX,
    [-config.maxTetherPx, config.maxTetherPx],
    [config.baseRotateDeg - 3.5, config.baseRotateDeg + 3.5],
  );

  // Subtle scale swell as cursor pulls it closer
  const dynamicScale = useTransform(proximity, [0, 1], [1, 1.05]);

  // Color vibrancy caps at 75% saturation / 25% remaining grayscale when cursor is right over it,
  // and starts softly muted (85% grayscale) at rest against the #595959 stage.
  const grayscalePercent = useTransform(proximity, [0, 1], [85, 25]);
  const contrastPercent = useTransform(proximity, [0, 1], [95, 112]);
  const cardOpacity = useTransform(proximity, [0, 1], [0.36, 0.75]);

  const imageFilter = useMotionTemplate`grayscale(${grayscalePercent}%) contrast(${contrastPercent}%)`;

  const entryOffsetX = config.enterFrom === "left" ? -120 : 120;

  useEffect(() => {
    const cardEl = cardRef.current;
    if (!cardEl || pointerX === null || pointerY === null) {
      targetX.set(0);
      targetY.set(0);
      targetProximity.set(0);
      return;
    }

    const rect = cardEl.getBoundingClientRect();
    // Compute anchor center without current spring offset
    const currentOffsetX = springX.get();
    const currentOffsetY = springY.get();
    const anchorCenterX = rect.left + rect.width / 2 - currentOffsetX;
    const anchorCenterY = rect.top + rect.height / 2 - currentOffsetY;

    const deltaX = pointerX - anchorCenterX;
    const deltaY = pointerY - anchorCenterY;
    const distance = Math.hypot(deltaX, deltaY);

    // Beyond influence radius: tether snaps the image cleanly back to origin
    if (distance > config.influenceRadiusPx) {
      targetX.set(0);
      targetY.set(0);
      targetProximity.set(0);
      return;
    }

    // Normalized closeness: 1 at center, 0 at edge of influenceRadiusPx
    const normalizedCloseness = 1 - distance / config.influenceRadiusPx;
    // Smooth ease-out curve for magnetic pull
    const magneticStrength = Math.pow(normalizedCloseness, 1.15);

    const rawPullX =
      deltaX * config.driftWeight * (0.45 + magneticStrength * 0.85);
    const rawPullY =
      deltaY * config.driftWeight * (0.45 + magneticStrength * 0.85);
    const rawPullDistance = Math.hypot(rawPullX, rawPullY);

    // Enforce hard tether boundary: if pull exceeds maxTetherPx, snap back to origin
    if (rawPullDistance > config.maxTetherPx) {
      targetX.set(0);
      targetY.set(0);
      targetProximity.set(0);
      return;
    }

    targetX.set(rawPullX);
    targetY.set(rawPullY);
    targetProximity.set(normalizedCloseness);
  }, [
    pointerX,
    pointerY,
    config.driftWeight,
    config.influenceRadiusPx,
    config.maxTetherPx,
    springX,
    springY,
    targetProximity,
    targetX,
    targetY,
  ]);

  return (
    <motion.div
      ref={cardRef}
      style={{
        x: springX,
        y: springY,
        rotate: dynamicRotate,
        scale: dynamicScale,
        opacity: cardOpacity,
      }}
      aria-hidden="true"
      className={`pointer-events-none absolute will-change-transform ${config.positionClassName} ${config.sizeClassName}`}
    >
      <motion.div
        initial={{ opacity: 0, x: entryOffsetX }}
        animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: entryOffsetX }}
        transition={{
          duration: 1.5,
          delay: config.enterDelaySec,
          ease: RESURRECT_EASE,
        }}
        className="relative h-full w-full overflow-hidden border border-canvas/15 bg-ink/40 shadow-md"
      >
        <motion.img
          src={config.src}
          alt={config.alt}
          style={{ filter: imageFilter }}
          className="h-full w-full object-cover select-none"
        />
        {/* Soft dark scrim that lifts as cursor gets closer (caps at 75% vibrancy) */}
        <motion.div
          style={{
            opacity: useTransform(proximity, [0, 1], [0.42, 0.1]),
          }}
          className="pointer-events-none absolute inset-0 bg-ink"
        />
      </motion.div>
    </motion.div>
  );
}

export function BuildHero() {
  const heroContainerRef = useRef<HTMLElement>(null);
  const isInView = useInView(heroContainerRef, { once: true, amount: 0.15 });
  const [pointerCoords, setPointerCoords] = useState<{
    x: number | null;
    y: number | null;
  }>({ x: null, y: null });

  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end start"],
  });

  // Staggered foreground typography scroll drift matching BrandHero
  const eyebrowY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -68]);
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const ctaY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      setPointerCoords({
        x: event.clientX,
        y: event.clientY,
      });
    },
    [],
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      setPointerCoords({
        x: event.clientX,
        y: event.clientY,
      });
    },
    [],
  );

  const handlePointerRelease = useCallback(() => {
    setPointerCoords({ x: null, y: null });
  }, []);

  const handleTouchMove = useCallback(
    (event: React.TouchEvent<HTMLElement>) => {
      const primaryTouch = event.touches[0];
      if (!primaryTouch) return;
      setPointerCoords({
        x: primaryTouch.clientX,
        y: primaryTouch.clientY,
      });
    },
    [],
  );

  const handleTouchStart = useCallback(
    (event: React.TouchEvent<HTMLElement>) => {
      const primaryTouch = event.touches[0];
      if (!primaryTouch) return;
      setPointerCoords({
        x: primaryTouch.clientX,
        y: primaryTouch.clientY,
      });
    },
    [],
  );

  return (
    <section
      ref={heroContainerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerRelease}
      onPointerCancel={handlePointerRelease}
      onPointerLeave={handlePointerRelease}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handlePointerRelease}
      onTouchCancel={handlePointerRelease}
      aria-label="Build Services Hero"
      className="relative min-h-[110vh] w-full overflow-hidden border-b border-border bg-canvas text-canvas"
    >
      {/* Static Monochrome Stage Backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[#595959]">
        {/* Matching Monochrome Hue & Contrast Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-ink/42"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/50"
        />
      </div>

      {/* Tethered Magnetic Images Entering From Left/Right */}
      <div className="pointer-events-none absolute inset-0 z-10">
        {TETHERED_BUILD_IMAGES.map((imageConfig) => (
          <TetheredImageCard
            key={imageConfig.id}
            config={imageConfig}
            pointerX={pointerCoords.x}
            pointerY={pointerCoords.y}
            isInView={isInView}
          />
        ))}
      </div>

      {/* Foreground Content Rising From Masked Baselines */}
      <div className="relative z-20 mx-auto flex min-h-[110vh] max-w-(--spacing-container) flex-col justify-between px-6 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24 lg:px-12">
        {/* Top Utility & Branch Index Bar */}
        <div className="overflow-hidden">
          <motion.div
            initial={{ y: "110%", opacity: 0 }}
            animate={isInView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
            transition={{ duration: 0.72, delay: 2.34, ease: RESURRECT_EASE }}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <Link
              href="/services"
              className="font-mono text-xs uppercase tracking-widest text-canvas/75 transition-colors hover:text-canvas"
            >
              ← All Services
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs uppercase tracking-widest text-canvas">
                Build
              </span>
            </div>
          </motion.div>
        </div>

        {/* Center-Left Editorial Statement Matching BrandHero Arrangement */}
        <div className="my-auto py-14 sm:py-24 lg:py-32">
          <motion.div style={{ y: eyebrowY }} className="will-change-transform">
            <div className="overflow-hidden">
              <motion.p
                initial={{ x: -48, opacity: 0 }}
                animate={isInView ? { x: 0, opacity: 1 } : { x: -48, opacity: 0 }}
                transition={{
                  duration: 0.78,
                  delay: 2.75,
                  ease: RESURRECT_EASE,
                }}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-canvas/75 sm:text-xs sm:tracking-[0.22em]"
              >
                Websites · E-Commerce · Mobile Applications
              </motion.p>
            </div>
          </motion.div>

          <motion.div style={{ y: headlineY }} className="will-change-transform">
            <h1 className="mt-5 max-w-5xl font-sans text-4xl font-medium leading-[1.04] tracking-tight text-canvas sm:mt-7 sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              {HEADLINE_LINES.map((line, idx) => (
                <span key={line.text} className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: "110%", opacity: 0 }}
                    animate={isInView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                    transition={{
                      duration: 0.85,
                      delay: 2.36 + idx * 0.08,
                      ease: RESURRECT_EASE,
                    }}
                    className={
                      line.muted
                        ? "block text-canvas/70 will-change-transform"
                        : "block will-change-transform"
                    }
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>
          </motion.div>

          <motion.div
            style={{ y: bodyY }}
            className="mt-8 grid grid-cols-1 gap-8 sm:mt-12 lg:grid-cols-12 lg:items-end will-change-transform"
          >
            <div className="lg:col-span-6 lg:col-start-6">
              <div className="overflow-hidden">
                <motion.p
                  initial={{ x: -56, y: 24, opacity: 0 }}
                  animate={
                    isInView
                      ? { x: 0, y: 0, opacity: 1 }
                      : { x: -56, y: 24, opacity: 0 }
                  }
                  transition={{
                    duration: 0.85,
                    delay: 2.8,
                    ease: RESURRECT_EASE,
                  }}
                  className="max-w-xl text-lg leading-relaxed text-canvas/85 sm:text-xl"
                >
                  Flagship websites, zero-to-one MVPs, high-converting
                  storefronts, and native mobile applications engineered for
                  speed, clarity, and lasting authority.
                </motion.p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom-Anchored CTAs Entering From Left and Right */}
        <motion.div
          style={{ y: ctaY }}
          className="overflow-hidden pt-4 will-change-transform"
        >
          <TwinCursorFillButtons
            className="justify-end"
            leftButton={{
              label: "View Work",
              href: "/our-work",
              hasArrow: false,
              defaultBgClassName: "bg-canvas",
              hoverBgClassName: "bg-ink",
              defaultTextClassName: "text-ink",
              hoverTextClassName: "text-canvas",
              className: "border-canvas/45 px-7 py-3.5 text-sm",
            }}
            rightButton={{
              label: "Start a Project",
              href: "/contact?branch=build",
              defaultBgClassName: "bg-ink/35 backdrop-blur-xs",
              hoverBgClassName: "bg-canvas",
              defaultTextClassName: "text-canvas",
              hoverTextClassName: "text-ink",
              className: "border-canvas/45 px-7 py-3.5 text-sm",
            }}
            renderLeftWrapper={(button) => (
              <motion.div
                initial={{ x: -64, opacity: 0 }}
                animate={isInView ? { x: 0, opacity: 1 } : { x: -64, opacity: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 2.9,
                  ease: RESURRECT_EASE,
                }}
              >
                {button}
              </motion.div>
            )}
            renderRightWrapper={(button) => (
              <motion.div
                initial={{ x: 64, opacity: 0 }}
                animate={isInView ? { x: 0, opacity: 1 } : { x: 64, opacity: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 2.9,
                  ease: RESURRECT_EASE,
                }}
              >
                {button}
              </motion.div>
            )}
          />
        </motion.div>
      </div>
    </section>
  );
}