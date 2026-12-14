"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AGENCY_NAME } from "@/constants/app-constants";
import { cn } from "@/utils/cn";

export type AgencyBranch = "build" | "brand" | "automate";

export interface AboutGalleryCard {
  id: string;
  branch: AgencyBranch;
  branchOrder: number;
  imageUrl: string;
  alt: string;
  caption: string;
  category: string;
  leftPct: number;
  topPct: number;
  sizeClass: string;
  depthFactor: number;
  initialRotationDeg: number;
}

const BRANCH_SEQUENCE: readonly AgencyBranch[] = ["build", "brand", "automate"];

const BRANCH_META: Record<
  AgencyBranch,
  { indexLabel: string; label: string }
> = {
  build: { indexLabel: "01", label: "Build" },
  brand: { indexLabel: "02", label: "Brand" },
  automate: { indexLabel: "03", label: "Automate" },
};

/**
 * 12 scattered cards grouped cleanly into 3 mutually exclusive 4-card branch sets:
 * - Build (4 cards): Systems Architecture, Flagship Platforms, Edge Compute, Product Interfaces
 * - Brand (4 cards): Executive Positioning, Editorial Restraint, Commerce Flagships, Visual Direction
 * - Automate (4 cards): Grounded Telemetry, Applied Intelligence, Agent Workflows, Decision Pipelines
 *
 * When a branch is active, ALL 4 of its cards rise out of the blurred background,
 * while ALL 8 cards from the other two branches sink and scale down into the background.
 */
const ABOUT_GALLERY_CARDS: AboutGalleryCard[] = [
  // ── BUILD SET (4 cards) ──────────────────────────────────────────────
  {
    id: "build-01",
    branch: "build",
    branchOrder: 0,
    imageUrl:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=85",
    alt: "Clean TypeScript production architecture on display",
    caption: "Systems Architecture",
    category: "BUILD / 01",
    leftPct: 6,
    topPct: 16,
    sizeClass: "w-44 sm:w-56 lg:w-64 aspect-[4/5]",
    depthFactor: 0.92,
    initialRotationDeg: -1.4,
  },
  {
    id: "build-02",
    branch: "build",
    branchOrder: 1,
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85",
    alt: "Architectural glass structure representing scalable foundations",
    caption: "Flagship Platforms",
    category: "BUILD / 02",
    leftPct: 27,
    topPct: 8,
    sizeClass: "w-40 sm:w-52 lg:w-60 aspect-square",
    depthFactor: 1.08,
    initialRotationDeg: 0.9,
  },
  {
    id: "build-03",
    branch: "build",
    branchOrder: 2,
    imageUrl:
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=85",
    alt: "Tactile mobile interface held in studio light",
    caption: "Product Interfaces",
    category: "BUILD / 03",
    leftPct: 45,
    topPct: 18,
    sizeClass: "w-48 sm:w-64 lg:w-72 aspect-[3/4]",
    depthFactor: 1.24,
    initialRotationDeg: -0.7,
  },
  {
    id: "build-04",
    branch: "build",
    branchOrder: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85",
    alt: "Precision hardware and edge compute module",
    caption: "Edge Infrastructure",
    category: "BUILD / 04",
    leftPct: 71,
    topPct: 28,
    sizeClass: "w-44 sm:w-56 lg:w-64 aspect-[4/5]",
    depthFactor: 0.88,
    initialRotationDeg: 1.3,
  },

  // ── BRAND SET (4 cards) ──────────────────────────────────────────────
  {
    id: "brand-01",
    branch: "brand",
    branchOrder: 0,
    imageUrl:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=85",
    alt: "Editorial portrait in crisp studio lighting",
    caption: "Executive Positioning",
    category: "BRAND / 01",
    leftPct: 12,
    topPct: 24,
    sizeClass: "w-44 sm:w-56 lg:w-64 aspect-[4/5]",
    depthFactor: 1.12,
    initialRotationDeg: 1.1,
  },
  {
    id: "brand-02",
    branch: "brand",
    branchOrder: 1,
    imageUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85",
    alt: "Minimalist design studio workspace",
    caption: "Editorial Restraint",
    category: "BRAND / 02",
    leftPct: 36,
    topPct: 10,
    sizeClass: "w-44 sm:w-56 lg:w-64 aspect-square",
    depthFactor: 0.94,
    initialRotationDeg: -1.2,
  },
  {
    id: "brand-03",
    branch: "brand",
    branchOrder: 2,
    imageUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=85",
    alt: "Minimalist monochrome retail flagship interior",
    caption: "Commerce Flagships",
    category: "BRAND / 03",
    leftPct: 58,
    topPct: 22,
    sizeClass: "w-48 sm:w-60 lg:w-68 aspect-[4/5]",
    depthFactor: 1.18,
    initialRotationDeg: 0.8,
  },
  {
    id: "brand-04",
    branch: "brand",
    branchOrder: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=900&q=85",
    alt: "Monochrome architectural light and shadow study",
    caption: "Visual Direction",
    category: "BRAND / 04",
    leftPct: 78,
    topPct: 12,
    sizeClass: "w-40 sm:w-52 lg:w-60 aspect-square",
    depthFactor: 0.84,
    initialRotationDeg: -1.5,
  },

  // ── AUTOMATE SET (4 cards) ───────────────────────────────────────────
  {
    id: "automate-01",
    branch: "automate",
    branchOrder: 0,
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85",
    alt: "Structured analytical telemetry and evaluation harness",
    caption: "Grounded Telemetry",
    category: "AUTOMATE / 01",
    leftPct: 8,
    topPct: 12,
    sizeClass: "w-44 sm:w-56 lg:w-64 aspect-square",
    depthFactor: 0.9,
    initialRotationDeg: -1.1,
  },
  {
    id: "automate-02",
    branch: "automate",
    branchOrder: 1,
    imageUrl:
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=900&q=85",
    alt: "Sculptural representation of neural retrieval",
    caption: "Applied Intelligence",
    category: "AUTOMATE / 02",
    leftPct: 30,
    topPct: 24,
    sizeClass: "w-48 sm:w-60 lg:w-68 aspect-[3/4]",
    depthFactor: 1.22,
    initialRotationDeg: 1.0,
  },
  {
    id: "automate-03",
    branch: "automate",
    branchOrder: 2,
    imageUrl:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=85",
    alt: "Structured data streams and deterministic pipelines",
    caption: "Agent Workflows",
    category: "AUTOMATE / 03",
    leftPct: 53,
    topPct: 10,
    sizeClass: "w-44 sm:w-56 lg:w-64 aspect-[4/5]",
    depthFactor: 1.04,
    initialRotationDeg: -0.9,
  },
  {
    id: "automate-04",
    branch: "automate",
    branchOrder: 3,
    imageUrl:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=85",
    alt: "High-density compute cluster and orchestration rack",
    caption: "Decision Pipelines",
    category: "AUTOMATE / 04",
    leftPct: 74,
    topPct: 30,
    sizeClass: "w-44 sm:w-56 lg:w-64 aspect-square",
    depthFactor: 0.86,
    initialRotationDeg: 1.4,
  },
];

function getResponsiveActiveCount(viewportWidth: number): number {
  if (viewportWidth >= 1200) return 4;
  if (viewportWidth >= 768) return 3;
  return 2;
}

export function AboutHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const [isTextEntered, setIsTextEntered] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [activeSlotCount, setActiveSlotCount] = useState(4);
  const [activeBranch, setActiveBranch] = useState<AgencyBranch>("build");

  // Physics & gesture accumulation stored in refs so rAF never triggers React re-renders
  const physicsRef = useRef({
    targetDriftX: 0,
    currentDriftX: 0,
    velocityX: 0,
    targetDriftY: 0,
    currentDriftY: 0,
    velocityY: 0,
    wheelAccumulatorX: 0,
    lastStepTimestamp: 0,
    lastScrollY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartDriftX: 0,
    dragTotalDeltaX: 0,
    didDragTriggerSwitch: false,
  });

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setIsTextEntered(true);
    });
    const galleryTimerId = window.setTimeout(() => {
      setHasEntered(true);
    }, 850);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(galleryTimerId);
    };
  }, []);

  useEffect(() => {
    const updateBreakpoint = () => {
      setActiveSlotCount(getResponsiveActiveCount(window.innerWidth));
    };

    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint, { passive: true });
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  const stepBranch = useCallback((direction: -1 | 1) => {
    const now = performance.now();
    // Cooldown prevents trackpad inertia from firing multiple branch switches in a single swipe
    if (now - physicsRef.current.lastStepTimestamp < 420) return;
    physicsRef.current.lastStepTimestamp = now;

    // Impart a gentle directional impulse so the cards visibly glide during the branch handoff
    physicsRef.current.targetDriftX = Math.max(
      -44,
      Math.min(44, physicsRef.current.targetDriftX - direction * 34),
    );

    setActiveBranch((prev) => {
      const idx = BRANCH_SEQUENCE.indexOf(prev);
      const nextIdx =
        (idx + direction + BRANCH_SEQUENCE.length) % BRANCH_SEQUENCE.length;
      return BRANCH_SEQUENCE[nextIdx];
    });
  }, []);

  const selectBranch = useCallback((branch: AgencyBranch) => {
    setActiveBranch((prev) => {
      if (prev === branch) return prev;
      const prevIdx = BRANCH_SEQUENCE.indexOf(prev);
      const nextIdx = BRANCH_SEQUENCE.indexOf(branch);
      const dir = nextIdx > prevIdx ? 1 : -1;
      physicsRef.current.lastStepTimestamp = performance.now();
      physicsRef.current.targetDriftX = -dir * 30;
      return branch;
    });
  }, []);

  // Vertical page scroll + horizontal wheel/trackpad gesture listener
  useEffect(() => {
    physicsRef.current.lastScrollY = window.scrollY;

    const handleWindowScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - physicsRef.current.lastScrollY;
      physicsRef.current.lastScrollY = currentY;

      physicsRef.current.targetDriftY = Math.max(
        -40,
        Math.min(40, physicsRef.current.targetDriftY - deltaY * 0.24),
      );
    };

    const handleWheel = (event: WheelEvent) => {
      const sectionEl = sectionRef.current;
      if (!sectionEl) return;

      const rect = sectionEl.getBoundingClientRect();
      const isOverHero = rect.bottom > 0 && rect.top < window.innerHeight;
      if (!isOverHero) return;

      const horizontalDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.shiftKey
            ? event.deltaY
            : 0;

      if (Math.abs(horizontalDelta) > 1) {
        event.preventDefault();
        const p = physicsRef.current;
        p.targetDriftX = Math.max(
          -44,
          Math.min(44, p.targetDriftX - horizontalDelta * 0.25),
        );
        p.wheelAccumulatorX += horizontalDelta;

        if (Math.abs(p.wheelAccumulatorX) >= 55) {
          const dir = p.wheelAccumulatorX > 0 ? 1 : -1;
          p.wheelAccumulatorX = 0;
          stepBranch(dir);
        }
      }
    };

    window.addEventListener("scroll", handleWindowScroll, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("scroll", handleWindowScroll);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [stepBranch]);

  // Pure DOM-mutating rAF spring-damper loop for silky, zero-glitch parallax & balancing
  useEffect(() => {
    let rafId = 0;
    let lastFrameKey = "";

    const tick = () => {
      const p = physicsRef.current;

      // Gently return drift impulses back toward neutral center (0) so cards settle & balance
      if (!p.isDragging) {
        p.targetDriftX *= 0.94;
      }
      p.targetDriftY *= 0.94;

      const stiffness = p.isDragging ? 0.22 : 0.045;
      const damping = p.isDragging ? 0.74 : 0.86;

      const forceX = (p.targetDriftX - p.currentDriftX) * stiffness;
      p.velocityX = (p.velocityX + forceX) * damping;
      p.currentDriftX += p.velocityX;

      const forceY = (p.targetDriftY - p.currentDriftY) * stiffness;
      p.velocityY = (p.velocityY + forceY) * damping;
      p.currentDriftY += p.velocityY;

      const tiltFromVelocity = Math.max(
        -3.5,
        Math.min(3.5, p.velocityX * 0.25),
      );

      const frameKey = `${p.currentDriftX.toFixed(2)}|${p.currentDriftY.toFixed(2)}|${tiltFromVelocity.toFixed(2)}`;
      if (frameKey === lastFrameKey) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastFrameKey = frameKey;

      cardRefs.current.forEach((cardEl, idx) => {
        if (!cardEl) return;
        const spec = ABOUT_GALLERY_CARDS[idx];
        const dx = p.currentDriftX * spec.depthFactor;
        const dy = p.currentDriftY * spec.depthFactor;
        const rot =
          spec.initialRotationDeg +
          tiltFromVelocity * (spec.depthFactor - 0.55);

        cardEl.style.setProperty("--drift-x", `${dx.toFixed(2)}px`);
        cardEl.style.setProperty("--drift-y", `${dy.toFixed(2)}px`);
        cardEl.style.setProperty("--drift-rot", `${rot.toFixed(2)}deg`);
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    p.isDragging = true;
    p.dragStartX = event.clientX;
    p.dragStartDriftX = p.targetDriftX;
    p.dragTotalDeltaX = 0;
    p.didDragTriggerSwitch = false;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.isDragging) return;

    const deltaX = event.clientX - p.dragStartX;
    p.dragTotalDeltaX = deltaX;
    p.targetDriftX = Math.max(
      -48,
      Math.min(48, p.dragStartDriftX + deltaX * 0.22),
    );

    if (!p.didDragTriggerSwitch && Math.abs(deltaX) > 65) {
      p.didDragTriggerSwitch = true;
      stepBranch(deltaX < 0 ? 1 : -1);
    }
  };

  const handlePointerUp = () => {
    physicsRef.current.isDragging = false;
  };

  return (
    <section
      ref={sectionRef}
      aria-label="About Hero"
      className="relative overflow-hidden border-b border-border bg-canvas pt-16 pb-16 sm:pt-24 sm:pb-24"
    >
      {/* Top Two-Column Editorial Statement */}
      <div className="mx-auto max-w-(--spacing-container) px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-3">
            <div className="overflow-hidden">
              <p
                style={{
                  transform: isTextEntered
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(0, 100%, 0)",
                  opacity: isTextEntered ? 1 : 0,
                }}
                className="font-mono text-xs uppercase tracking-widest text-ink-muted transition-[transform,opacity] duration-700 ease-out"
              >
                Who We Are
              </p>
            </div>
          </div>

          <div className="lg:col-span-9">
            <h1 className="max-w-4xl text-3xl font-medium leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              <span className="block overflow-hidden pb-1">
                <span
                  style={{
                    transform: isTextEntered
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, 100%, 0)",
                    opacity: isTextEntered ? 1 : 0,
                    transitionDelay: isTextEntered ? "80ms" : "0ms",
                  }}
                  className="block transition-[transform,opacity] duration-800 ease-out"
                >
                  {AGENCY_NAME} is a digital practice
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span
                  style={{
                    transform: isTextEntered
                      ? "translate3d(0, 0, 0)"
                      : "translate3d(0, 100%, 0)",
                    opacity: isTextEntered ? 1 : 0,
                    transitionDelay: isTextEntered ? "180ms" : "0ms",
                  }}
                  className="block text-ink-muted transition-[transform,opacity] duration-800 ease-out"
                >
                  shaping how ambitious companies build software, express their
                  brand, and deploy intelligence.
                </span>
              </span>
            </h1>

            {/* Branch Filter Pills + Side-Scroll Controls */}
            <div
              style={{
                opacity: isTextEntered ? 1 : 0,
                transitionDelay: isTextEntered ? "360ms" : "0ms",
              }}
              className={cn(
                "mt-8 flex flex-wrap items-center justify-between gap-4 transition-opacity duration-700 ease-out",
                !isTextEntered && "pointer-events-none",
              )}
            >
              <div
                role="tablist"
                aria-label="Agency practice branches"
                className="flex flex-wrap items-center gap-2"
              >
                {BRANCH_SEQUENCE.map((branch) => {
                  const isSelected = activeBranch === branch;
                  const meta = BRANCH_META[branch];
                  return (
                    <button
                      key={branch}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => selectBranch(branch)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-all duration-300",
                        isSelected
                          ? "border-ink bg-ink text-canvas shadow-xs"
                          : "border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink",
                      )}
                    >
                      <span
                        className={cn(
                          "text-[10px]",
                          isSelected ? "text-canvas/70" : "text-ink-muted/70",
                        )}
                      >
                        {meta.indexLabel}
                      </span>
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden font-mono text-[11px] uppercase tracking-widest text-ink-muted sm:inline">
                  Side-scroll or click any frame
                </span>
                <div
                  className="flex items-center gap-2"
                  aria-label="Branch gallery controls"
                >
                  <button
                    type="button"
                    onClick={() => stepBranch(-1)}
                    aria-label="Previous branch set"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-xs text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => stepBranch(1)}
                    aria-label="Next branch set"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas font-mono text-xs text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated 2D Scattered Gallery Area:
          - Background plane (z-0): inactive branch sets scaled down (scale 0.72), blurred (blur 7px), grayscale
          - Frosted atmospheric blur veil (z-10): diffuses the background plane
          - Foreground plane (z-30): all 4 cards of the active branch set rise up at full scale (scale 1.05), full color, high shadow
      */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mx-auto mt-12 h-[28rem] w-full max-w-[100rem] cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing sm:mt-16 sm:h-[36rem] lg:h-[42rem]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 inset-y-4 rounded-2xl bg-surface/75 blur-xl"
        />

        {/* Frosted Atmospheric Blur Veil separating background depth (z-0) from popped foreground branch set (z-30) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-canvas/25"
        />

        <div className="absolute inset-0">
          {ABOUT_GALLERY_CARDS.map((card, idx) => {
            const isBranchActive =
              card.branch === activeBranch &&
              card.branchOrder < activeSlotCount;

            const transitionDelayMs = !hasEntered
              ? idx * 75
              : isBranchActive
                ? card.branchOrder * 85
                : (idx % 4) * 50;

            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={cn("absolute will-change-transform", card.sizeClass)}
                style={{
                  left: `${card.leftPct}%`,
                  top: `${card.topPct}%`,
                  zIndex: isBranchActive ? 30 + card.branchOrder : 0,
                  transform: `translate3d(var(--drift-x, 0px), var(--drift-y, 0px), 0px) rotate(var(--drift-rot, ${card.initialRotationDeg}deg))`,
                }}
              >
              <button
                type="button"
                onClick={() => {
                  // Ignore click if user was dragging horizontally
                  if (Math.abs(physicsRef.current.dragTotalDeltaX) > 10) return;
                  if (!isBranchActive) {
                    selectBranch(card.branch);
                  }
                }}
                aria-label={
                  isBranchActive
                    ? `${card.caption} (${BRANCH_META[card.branch].label})`
                    : `Activate ${BRANCH_META[card.branch].label} branch gallery`
                }
                style={{
                  transitionDelay: `${transitionDelayMs}ms`,
                  transform: !hasEntered
                    ? "translate3d(-180px, -140px, 0px) rotate(-6deg) scale(0.68)"
                    : isBranchActive
                      ? "translate3d(0px, -8px, 0px) scale(1.05)"
                      : "translate3d(0px, 14px, 0px) scale(0.72)",
                }}
                className={cn(
                  "group relative block h-full w-full overflow-hidden rounded-sm border text-left will-change-[transform,filter,opacity]",
                  "transition-[transform,filter,opacity,box-shadow,border-color] duration-[1150ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
                  !hasEntered
                    ? "opacity-0 blur-[10px] grayscale"
                    : isBranchActive
                      ? "cursor-default border-border-strong/30 bg-canvas opacity-100 shadow-[0_32px_80px_-14px_rgba(0,0,0,0.32)] blur-0 grayscale-0"
                      : "cursor-pointer border-border/35 bg-surface/60 opacity-60 shadow-none blur-[7px] grayscale hover:opacity-80 hover:blur-[3.5px]",
                )}
              >
                <img
                  src={card.imageUrl}
                  alt={card.alt}
                  draggable={false}
                  className={cn(
                    "h-full w-full object-cover transition-transform duration-[1150ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isBranchActive
                      ? "scale-100 group-hover:scale-[1.04]"
                      : "scale-[1.08]",
                  )}
                />

                {/* Soft atmospheric veil over background branch cards */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 bg-canvas/35 transition-opacity duration-[1150ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isBranchActive ? "opacity-0" : "opacity-100",
                  )}
                />

                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 flex items-center justify-between bg-ink/85 px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-canvas transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    isBranchActive
                      ? "translate-y-0 opacity-100 delay-200"
                      : "translate-y-2 opacity-0",
                  )}
                >
                  <span className="truncate">{card.caption}</span>
                  <span className="ml-2 shrink-0 text-canvas/70">
                    {card.category}
                  </span>
                </div>
              </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}