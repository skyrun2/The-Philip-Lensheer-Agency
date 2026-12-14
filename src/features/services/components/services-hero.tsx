"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlipGrid, type FlipGridHandle } from "@/components/shared/flip-grid";
import { TwinCursorFillButtons } from "@/components/ui/twin-cursor-fill-buttons";
import { HERO_GRID_TILE_SIZE_PX } from "@/constants/hero-grid-constants";
import { cn } from "@/utils/cn";

export interface ServiceHeroCapabilityLine {
  tag: string;
  oneLiner: string;
}

export interface ServiceHeroBranchSlide {
  slug: string;
  label: string;
  capabilities: ServiceHeroCapabilityLine[];
}

const SERVICE_HERO_BRANCHES: ServiceHeroBranchSlide[] = [
  {
    slug: "build",
    label: "Build",
    capabilities: [
      {
        tag: "Websites",
        oneLiner:
          "Flagship editorial websites engineered for speed, clarity, and lasting authority.",
      },
      {
        tag: "MVPs",
        oneLiner:
          "Zero-to-one product builds shipped fast enough to validate and resilient enough to scale.",
      },
      {
        tag: "E-Commerce",
        oneLiner:
          "High-converting storefronts architected for frictionless checkout and global scale.",
      },
      {
        tag: "Mobile Apps",
        oneLiner:
          "Tactile iOS and Android applications crafted with native responsiveness.",
      },
      {
        tag: "Performance & SEO",
        oneLiner:
          "Deep technical audits, Core Web Vitals tuning, and search strategies that compound.",
      },
    ],
  },
  {
    slug: "brand",
    label: "Brand",
    capabilities: [
      {
        tag: "Notable Figures",
        oneLiner:
          "Distinctive personal positioning and digital presence for founders, executives, and creators.",
      },
      {
        tag: "Social Media",
        oneLiner:
          "High-signal content engines and channel direction that turn attention into trust.",
      },
      {
        tag: "Brand Identity",
        oneLiner:
          "Cohesive visual systems, typography, and verbal tone built to stand apart.",
      },
    ],
  },
  {
    slug: "automate",
    label: "Automate",
    capabilities: [
      {
        tag: "Chatbots",
        oneLiner:
          "Domain-grounded conversational assistants trained on your real knowledge base.",
      },
      {
        tag: "AI Systems in Sites",
        oneLiner:
          "Intelligent search, triage, and custom workflows embedded directly into your product.",
      },
      {
        tag: "AI-Generated Content",
        oneLiner:
          "Editorial-grade multimodal pipelines that scale production without losing your voice.",
      },
    ],
  },
];

const INITIAL_CASCADE_WAIT_MS = 3200;
const CAPABILITY_WAIT_MS = 6000;
const BRANCH_TRANSITION_WAIT_MS = 4200;
const MAX_VISIBLE_SUBBRANCH_BUTTONS = 3;
const COMPACT_VISIBLE_SUBBRANCH_BUTTONS = 2;
const TEXT_CARD_GRID_ROWS = 4;
const TEXT_CARD_GRID_COLS = 30;
const TEXT_CARD_STEP_DELAY_MS = 34;
const TEXT_CARD_FLIP_DURATION_MS = 1360;

/**
 * Distributes a sentence across a `rows x cols` grid where each cell holds
 * at most one character. Words wrap cleanly onto the next row so words stay
 * intact, and consecutive characters in a word sit in adjacent single-char cells.
 */
function distributeCharsIntoGridCells(
  text: string,
  rows: number,
  cols: number,
): string[][] {
  const grid: string[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ""),
  );

  const words = text.trim().split(/\s+/);
  let row = 0;
  let col = 0;

  for (let wordIdx = 0; wordIdx < words.length; wordIdx += 1) {
    if (row >= rows) break;

    const chars = Array.from(words[wordIdx]);
    const neededCols = chars.length;

    if (col > 0 && col + neededCols > cols) {
      row += 1;
      col = 0;
      if (row >= rows) break;
    }

    for (let i = 0; i < chars.length; i += 1) {
      if (col >= cols) {
        row += 1;
        col = 0;
        if (row >= rows) break;
      }
      grid[row][col] = chars[i];
      col += 1;
    }

    // Single space cell between words on the same row
    if (wordIdx < words.length - 1 && col < cols) {
      col += 1;
    }
  }

  return grid;
}

interface TextCardGridCellProps {
  row: number;
  col: number;
  targetChar: string;
  waveNonce: number;
}

function TextCardGridCell({
  row,
  col,
  targetChar,
  waveNonce,
}: TextCardGridCellProps) {
  const [displayedChar, setDisplayedChar] = useState("");
  const [activeFlipNonce, setActiveFlipNonce] = useState(0);
  const previousCharRef = useRef("");

  useEffect(() => {
    if (waveNonce === 0) {
      setDisplayedChar("");
      previousCharRef.current = "";
      return;
    }

    const hadChar = previousCharRef.current.length > 0;
    const hasChar = targetChar.length > 0;
    previousCharRef.current = targetChar;

    // Only cells where a character exists (outgoing or incoming) flip and transition
    if (!hadChar && !hasChar) {
      setDisplayedChar(targetChar);
      return;
    }

    const tileDelayMs = col * TEXT_CARD_STEP_DELAY_MS + row * 44;
    const swapAtMs = tileDelayMs + Math.round(TEXT_CARD_FLIP_DURATION_MS * 0.48);
    const finishAtMs = tileDelayMs + TEXT_CARD_FLIP_DURATION_MS + 40;

    setActiveFlipNonce(waveNonce);

    const swapTimer = window.setTimeout(() => {
      setDisplayedChar(targetChar);
    }, swapAtMs);

    const finishTimer = window.setTimeout(() => {
      setActiveFlipNonce(0);
    }, finishAtMs);

    return () => {
      window.clearTimeout(swapTimer);
      window.clearTimeout(finishTimer);
    };
  }, [col, row, targetChar, waveNonce]);

  const tileDelayMs = col * TEXT_CARD_STEP_DELAY_MS + row * 44;
  const isFlipping = activeFlipNonce > 0;

  return (
    <div
      key={`${row}-${col}-${activeFlipNonce}`}
      style={
        isFlipping
          ? {
              animationDelay: `${tileDelayMs}ms`,
              animationDuration: `${TEXT_CARD_FLIP_DURATION_MS}ms`,
            }
          : undefined
      }
      className={cn(
        "hero-tile-base flex items-center justify-center overflow-hidden border-transparent px-0 text-center font-sans text-[13px] font-medium leading-none tracking-normal text-ink sm:text-[17px] lg:text-[19px]",
        isFlipping
          ? "card-cell-anim-flip"
          : "bg-transparent [transform:perspective(700px)_rotateY(0deg)]",
      )}
    >
      {displayedChar}
    </div>
  );
}

type PillWipeStage = "ready-left" | "entering" | "active" | "exiting-right";

interface CapabilitySubBranchButtonProps {
  label: string;
  isActive: boolean;
  isCompleted: boolean;
  isHiddenInTray?: boolean;
  initialWipeDelayMs?: number;
  onClick: () => void;
}

function CapabilitySubBranchButton({
  label,
  isActive,
  isCompleted,
  isHiddenInTray = false,
  initialWipeDelayMs = 0,
  onClick,
}: CapabilitySubBranchButtonProps) {
  const [wipeStage, setWipeStage] = useState<PillWipeStage>("ready-left");
  const prevActiveRef = useRef<boolean | null>(null);

  useEffect(() => {
    const prevActive = prevActiveRef.current;
    prevActiveRef.current = isActive;

    // Initial mount (or first pill of a newly-swapped branch): wait until pill settles in tray, then wipe black fill
    if (prevActive === null) {
      if (!isActive) return;

      let raf1 = 0;
      let raf2 = 0;
      let settleTimer = 0;

      const startTimer = window.setTimeout(() => {
        raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(() => {
            setWipeStage("entering");
          });
        });
        settleTimer = window.setTimeout(() => {
          setWipeStage("active");
        }, 720);
      }, initialWipeDelayMs);

      return () => {
        window.clearTimeout(startTimer);
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
        window.clearTimeout(settleTimer);
      };
    }

    if (prevActive === isActive) return;

    if (isActive) {
      setWipeStage("ready-left");
      const rafId = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setWipeStage("entering");
        });
      });
      const settleTimer = window.setTimeout(() => {
        setWipeStage("active");
      }, 540);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(settleTimer);
      };
    }

    setWipeStage("exiting-right");
    const resetTimer = window.setTimeout(() => {
      setWipeStage("ready-left");
    }, 540);
    return () => {
      window.clearTimeout(resetTimer);
    };
  }, [isActive, initialWipeDelayMs]);

  const overlayClipPath =
    wipeStage === "entering" || wipeStage === "active"
      ? "inset(0 0% 0 0)"
      : wipeStage === "exiting-right"
        ? "inset(0 0% 0 100%)"
        : "inset(0 100% 0 0)";

  const isAnimating = wipeStage === "entering" || wipeStage === "exiting-right";

  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={isHiddenInTray ? -1 : 0}
      aria-hidden={isHiddenInTray}
      aria-label={label}
      aria-pressed={isActive}
      className={cn(
        "relative shrink-0 whitespace-nowrap cursor-pointer overflow-hidden rounded-full border px-3 py-1 font-mono text-[11px] transition-colors duration-300",
        isCompleted
          ? "border-transparent bg-surface-elevated text-ink-secondary hover:border-border-strong hover:text-ink"
          : "border-border bg-surface text-ink-muted hover:border-border-strong hover:bg-surface-elevated/60 hover:text-ink-secondary",
      )}
    >
      <span className="relative z-0 block">{label}</span>
      <span
        aria-hidden="true"
        style={{
          clipPath: overlayClipPath,
          transitionProperty: isAnimating ? "clip-path" : "none",
          transitionDuration: isAnimating ? "520ms" : "0ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-full bg-ink px-3 py-1 text-canvas"
      >
        {label}
      </span>
    </button>
  );
}

type BranchWipeStage = "ready" | "entering" | "active" | "exiting";

interface BranchDisciplineButtonProps {
  label: string;
  isActive: boolean;
  initialWipeDelayMs?: number;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

function BranchDisciplineButton({
  label,
  isActive,
  initialWipeDelayMs = 0,
  onClick,
}: BranchDisciplineButtonProps) {
  const [wipeStage, setWipeStage] = useState<BranchWipeStage>("ready");
  const prevActiveRef = useRef<boolean | null>(null);

  useEffect(() => {
    const prevActive = prevActiveRef.current;
    prevActiveRef.current = isActive;

    // Initial mount: start in muted default color, then wipe black + underline from left
    if (prevActive === null) {
      if (!isActive) return;

      let raf1 = 0;
      let raf2 = 0;
      let settleTimer = 0;

      const startTimer = window.setTimeout(() => {
        raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(() => {
            setWipeStage("entering");
          });
        });
        settleTimer = window.setTimeout(() => {
          setWipeStage("active");
        }, 720);
      }, initialWipeDelayMs);

      return () => {
        window.clearTimeout(startTimer);
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
        window.clearTimeout(settleTimer);
      };
    }

    if (prevActive === isActive) return;

    if (isActive) {
      setWipeStage("ready");
      const rafId = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setWipeStage("entering");
        });
      });
      const settleTimer = window.setTimeout(() => {
        setWipeStage("active");
      }, 540);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(settleTimer);
      };
    }

    setWipeStage("exiting");
    const resetTimer = window.setTimeout(() => {
      setWipeStage("ready");
    }, 540);
    return () => {
      window.clearTimeout(resetTimer);
    };
  }, [isActive, initialWipeDelayMs]);

  // Always wipe from left to right (and exit toward right) for active black text + underline
  const overlayClipPath =
    wipeStage === "entering" || wipeStage === "active"
      ? "inset(0 0% 0 0%)"
      : wipeStage === "exiting"
        ? "inset(0 0% 0 100%)"
        : "inset(0 100% 0 0%)";

  const isAnimating = wipeStage === "entering" || wipeStage === "exiting";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={cn(
        "group relative cursor-pointer pb-1 font-mono text-sm uppercase tracking-[0.22em] transition-transform duration-300 sm:text-base",
        isActive && "translate-x-1",
      )}
    >
      {/* Base muted layer */}
      <span className="relative z-0 block text-ink-muted/60 transition-colors duration-300 group-hover:text-ink-secondary">
        {label}
      </span>

      {/* Directional wipe active layer (bold ink + underline) */}
      <span
        aria-hidden="true"
        style={{
          clipPath: overlayClipPath,
          transitionProperty: isAnimating ? "clip-path" : "none",
          transitionDuration: isAnimating ? "520ms" : "0ms",
          transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 z-10 block pb-1 font-bold text-ink"
      >
        <span className="relative inline-block">
          {label}
          <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-ink" />
        </span>
      </span>
    </button>
  );
}

export interface ServicesHeroProps {
  initialWaitMs?: number;
  capabilityWaitMs?: number;
  branchTransitionWaitMs?: number;
}

export function ServicesHero({
  initialWaitMs = INITIAL_CASCADE_WAIT_MS,
  capabilityWaitMs = CAPABILITY_WAIT_MS,
  branchTransitionWaitMs = BRANCH_TRANSITION_WAIT_MS,
}: ServicesHeroProps) {
  const flipGridRef = useRef<FlipGridHandle | null>(null);
  const hasStartedCascadeRef = useRef(false);

  const [branchIndex, setBranchIndex] = useState(0);
  const [exitingBranchState, setExitingBranchState] = useState<{
    branchIndex: number;
    windowStart: number;
    visibleCount: number;
  } | null>(null);
  const [branchSwapNonce, setBranchSwapNonce] = useState(0);
  const [capabilityIndex, setCapabilityIndex] = useState(0);
  const [visibleSubBranchCount, setVisibleSubBranchCount] = useState(
    MAX_VISIBLE_SUBBRANCH_BUTTONS,
  );
  const [trayWindowStart, setTrayWindowStart] = useState(0);
  const [trayGeometry, setTrayGeometry] = useState<{
    offsetXPx: number;
    viewportWidthPx: number | null;
  }>({ offsetXPx: 0, viewportWidthPx: null });
  const [cardWaveNonce, setCardWaveNonce] = useState(0);

  const trayWrapperRef = useRef<HTMLDivElement | null>(null);
  const activeTrayTrackRef = useRef<HTMLDivElement | null>(null);
  const trayWindowStartRef = useRef(0);
  trayWindowStartRef.current = trayWindowStart;
  const visibleSubBranchCountRef = useRef(MAX_VISIBLE_SUBBRANCH_BUTTONS);
  visibleSubBranchCountRef.current = visibleSubBranchCount;

  const activeBranch = SERVICE_HERO_BRANCHES[branchIndex];
  const exitingBranch =
    exitingBranchState !== null
      ? SERVICE_HERO_BRANCHES[exitingBranchState.branchIndex]
      : null;
  const activeCapability = activeBranch.capabilities[capabilityIndex];

  const scheduleContentSwap = useCallback(
    (nextBranchIdx: number, nextCapabilityIdx: number) => {
      hasStartedCascadeRef.current = true;
      setCardWaveNonce((nonce) => nonce + 1);
      const nextBranch = SERVICE_HERO_BRANCHES[nextBranchIdx];
      const visibleLimit = visibleSubBranchCountRef.current;
      const maxWindowStart = Math.max(
        0,
        nextBranch.capabilities.length - visibleLimit,
      );

      setBranchIndex((prevBranchIdx) => {
        if (prevBranchIdx !== nextBranchIdx) {
          setExitingBranchState({
            branchIndex: prevBranchIdx,
            windowStart: trayWindowStartRef.current,
            visibleCount: visibleLimit,
          });
          setBranchSwapNonce((nonce) => nonce + 1);
          const initialWindowStart = Math.min(
            maxWindowStart,
            Math.max(0, nextCapabilityIdx - (visibleLimit - 1)),
          );
          setTrayWindowStart(initialWindowStart);
        } else {
          setTrayWindowStart((prevStart) => {
            if (nextCapabilityIdx < prevStart) {
              return Math.max(0, nextCapabilityIdx);
            }
            if (nextCapabilityIdx >= prevStart + visibleLimit) {
              return Math.min(
                maxWindowStart,
                nextCapabilityIdx - (visibleLimit - 1),
              );
            }
            return Math.min(maxWindowStart, prevStart);
          });
        }
        return nextBranchIdx;
      });
      setCapabilityIndex(nextCapabilityIdx);
    },
    [],
  );

  useEffect(() => {
    if (exitingBranchState === null) return;
    const clearExitTimer = window.setTimeout(() => {
      setExitingBranchState(null);
    }, 680);
    return () => {
      window.clearTimeout(clearExitTimer);
    };
  }, [exitingBranchState, branchSwapNonce]);

  const measureSubBranchTray = useCallback(() => {
    const trackEl = activeTrayTrackRef.current;
    if (!trackEl) return;

    const itemEls = Array.from(trackEl.children) as HTMLElement[];
    if (itemEls.length === 0) return;

    const availableWidthPx = trayWrapperRef.current?.clientWidth ?? 0;
    let maxThreeSpanPx = 0;
    if (itemEls.length >= MAX_VISIBLE_SUBBRANCH_BUTTONS) {
      for (
        let idx = 0;
        idx <= itemEls.length - MAX_VISIBLE_SUBBRANCH_BUTTONS;
        idx += 1
      ) {
        const startEl = itemEls[idx];
        const endEl = itemEls[idx + MAX_VISIBLE_SUBBRANCH_BUTTONS - 1];
        if (startEl && endEl) {
          const spanPx =
            endEl.offsetLeft + endEl.offsetWidth - startEl.offsetLeft;
          if (spanPx > maxThreeSpanPx) {
            maxThreeSpanPx = spanPx;
          }
        }
      }
    }

    const nextVisibleLimit =
      itemEls.length >= MAX_VISIBLE_SUBBRANCH_BUTTONS &&
      availableWidthPx > 0 &&
      maxThreeSpanPx > availableWidthPx
        ? COMPACT_VISIBLE_SUBBRANCH_BUTTONS
        : MAX_VISIBLE_SUBBRANCH_BUTTONS;

    if (nextVisibleLimit !== visibleSubBranchCountRef.current) {
      visibleSubBranchCountRef.current = nextVisibleLimit;
      setVisibleSubBranchCount(nextVisibleLimit);
    }

    const maxStart = Math.max(0, itemEls.length - nextVisibleLimit);
    let safeStart = Math.min(trayWindowStart, maxStart);
    if (capabilityIndex < safeStart) {
      safeStart = Math.max(0, capabilityIndex);
    } else if (capabilityIndex >= safeStart + nextVisibleLimit) {
      safeStart = Math.min(
        maxStart,
        capabilityIndex - (nextVisibleLimit - 1),
      );
    }

    if (safeStart !== trayWindowStart) {
      setTrayWindowStart(safeStart);
    }

    const visibleEnd = Math.min(
      itemEls.length - 1,
      safeStart + nextVisibleLimit - 1,
    );

    const firstVisibleEl = itemEls[safeStart];
    const lastVisibleEl = itemEls[visibleEnd];
    if (!firstVisibleEl || !lastVisibleEl) return;

    const offsetXPx = firstVisibleEl.offsetLeft;
    const viewportWidthPx =
      lastVisibleEl.offsetLeft + lastVisibleEl.offsetWidth - offsetXPx;

    setTrayGeometry((prev) => {
      if (
        prev.viewportWidthPx !== null &&
        Math.abs(prev.offsetXPx - offsetXPx) < 0.5 &&
        Math.abs(prev.viewportWidthPx - viewportWidthPx) < 0.5
      ) {
        return prev;
      }
      return { offsetXPx, viewportWidthPx };
    });
  }, [trayWindowStart, capabilityIndex]);

  useEffect(() => {
    measureSubBranchTray();
    const trackEl = activeTrayTrackRef.current;
    const wrapperEl = trayWrapperRef.current;
    if ((!trackEl && !wrapperEl) || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      measureSubBranchTray();
    });
    if (trackEl) observer.observe(trackEl);
    if (wrapperEl) observer.observe(wrapperEl);
    return () => {
      observer.disconnect();
    };
  }, [measureSubBranchTray, branchIndex, branchSwapNonce]);

  const cellGrid = useMemo(
    () =>
      distributeCharsIntoGridCells(
        activeCapability.oneLiner,
        TEXT_CARD_GRID_ROWS,
        TEXT_CARD_GRID_COLS,
      ),
    [activeCapability.oneLiner],
  );

  useEffect(() => {
    const revealTimer = window.setTimeout(() => {
      setCardWaveNonce((nonce) => (nonce === 0 ? 1 : nonce));
    }, 460);
    return () => {
      window.clearTimeout(revealTimer);
    };
  }, []);

  useEffect(() => {
    const currentBranch = SERVICE_HERO_BRANCHES[branchIndex];
    const isLastCapabilityInBranch =
      capabilityIndex >= currentBranch.capabilities.length - 1;

    const baseWaitMs = isLastCapabilityInBranch
      ? branchTransitionWaitMs
      : capabilityWaitMs;
    const waitPeriodMs =
      !hasStartedCascadeRef.current && branchIndex === 0 && capabilityIndex === 0
        ? initialWaitMs + baseWaitMs
        : baseWaitMs;

    const stepTimeoutId = window.setTimeout(() => {
      if (!isLastCapabilityInBranch) {
        scheduleContentSwap(branchIndex, capabilityIndex + 1);
      } else {
        const nextBranchIdx = (branchIndex + 1) % SERVICE_HERO_BRANCHES.length;
        scheduleContentSwap(nextBranchIdx, 0);
      }
    }, waitPeriodMs);

    return () => {
      window.clearTimeout(stepTimeoutId);
    };
  }, [
    branchIndex,
    capabilityIndex,
    initialWaitMs,
    capabilityWaitMs,
    branchTransitionWaitMs,
    scheduleContentSwap,
  ]);

  const handleSelectBranch = (targetBranchIdx: number) => {
    if (targetBranchIdx === branchIndex && capabilityIndex === 0) {
      return;
    }
    scheduleContentSwap(targetBranchIdx, 0);
  };

  return (
    <section
      aria-label="Services Hero"
      className="relative h-[calc(100vh-5rem)] min-h-140 w-full border-b border-border"
    >
      <FlipGrid
        ref={flipGridRef}
        tileSizePx={HERO_GRID_TILE_SIZE_PX}
        protectedZoneColRatio={0.82}
        protectedZoneRowRatio={0.74}
        protectedZoneClassName="items-center justify-start px-2 text-left sm:px-10 lg:px-14"
      >
        <div className="grid w-full max-w-(--spacing-container) grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left: Stacked bold & slanted "WHAT WE DO" + cascading branch discipline */}
          <div className="lg:col-span-5">
            <h1
              aria-label="What We Do"
              className="select-none text-4xl font-extrabold italic leading-[0.92] tracking-tighter text-ink uppercase sm:text-6xl lg:text-7xl"
            >
              {(["WHAT", "WE", "DO"] as const).map((word, wordIdx) => (
                <span
                  key={word}
                  style={{ animationDelay: `${140 + wordIdx * 145}ms` }}
                  className="block animate-hero-headline-word"
                >
                  {word}
                </span>
              ))}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-3 lg:flex-col lg:items-start lg:gap-1.5">
              {SERVICE_HERO_BRANCHES.map((branch, idx) => (
                <div key={branch.slug} className="overflow-hidden py-0.5">
                  <div
                    style={{ animationDelay: `${560 + idx * 140}ms` }}
                    className="animate-hero-branch-rise"
                  >
                    <BranchDisciplineButton
                      label={branch.label}
                      isActive={idx === branchIndex}
                      initialWipeDelayMs={1500}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleSelectBranch(idx);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Active branch capability one-liners cycling sequentially before branch cascades */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">
                {activeBranch.label}
              </span>
            </div>

            {/* Fixed-size single-character flip-grid text card with transparent grid lines */}
            <div
              onClick={(event) => {
                event.stopPropagation();
                const isLastInBranch =
                  capabilityIndex >= activeBranch.capabilities.length - 1;
                if (!isLastInBranch) {
                  scheduleContentSwap(branchIndex, capabilityIndex + 1);
                } else {
                  scheduleContentSwap(
                    (branchIndex + 1) % SERVICE_HERO_BRANCHES.length,
                    0,
                  );
                }
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  const isLastInBranch =
                    capabilityIndex >= activeBranch.capabilities.length - 1;
                  if (!isLastInBranch) {
                    scheduleContentSwap(branchIndex, capabilityIndex + 1);
                  } else {
                    scheduleContentSwap(
                      (branchIndex + 1) % SERVICE_HERO_BRANCHES.length,
                      0,
                    );
                  }
                }
              }}
              aria-label={`${activeBranch.label} capability description: ${activeCapability.oneLiner}`}
              style={{
                gridTemplateColumns: `repeat(${TEXT_CARD_GRID_COLS}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${TEXT_CARD_GRID_ROWS}, minmax(0, 1fr))`,
              }}
              className="-mx-6 mt-4 grid h-28 w-[calc(100%+3rem)] max-w-none cursor-pointer overflow-hidden border-transparent bg-transparent select-none sm:mx-0 sm:h-36 sm:w-full sm:max-w-[38rem] lg:h-40 lg:max-w-[42rem]"
            >
              {Array.from({ length: TEXT_CARD_GRID_ROWS }, (_, row) =>
                Array.from({ length: TEXT_CARD_GRID_COLS }, (_, col) => (
                  <TextCardGridCell
                    key={`${row}-${col}`}
                    row={row}
                    col={col}
                    targetChar={cellGrid[row]?.[col] ?? ""}
                    waveNonce={cardWaveNonce}
                  />
                )),
              )}
            </div>

            {/* Capability step progress bars for current branch (max 3 visible, drops to 2 on narrow mobile screens) */}
            <div
              ref={trayWrapperRef}
              onClick={(event) => event.stopPropagation()}
              className="relative mt-7 py-0.5"
              aria-label={`${activeBranch.label} capabilities`}
            >
              {exitingBranch && exitingBranchState && (
                <div
                  key={`exiting-${exitingBranch.slug}-${branchSwapNonce}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex flex-nowrap items-center gap-2 overflow-hidden py-0.5"
                >
                  {exitingBranch.capabilities
                    .slice(
                      exitingBranchState.windowStart,
                      exitingBranchState.windowStart +
                        exitingBranchState.visibleCount,
                    )
                    .map((cap, visibleIdx, visibleSlice) => {
                      const reverseIdx = visibleSlice.length - 1 - visibleIdx;

                      return (
                        <div
                          key={cap.tag}
                          style={{ animationDelay: `${reverseIdx * 45}ms` }}
                          className="shrink-0 animate-subbranch-race-out-right"
                        >
                          <CapabilitySubBranchButton
                            label={cap.tag}
                            isActive={false}
                            isCompleted={true}
                            isHiddenInTray={true}
                            onClick={() => {}}
                          />
                        </div>
                      );
                    })}
                </div>
              )}

              <div
                style={
                  trayGeometry.viewportWidthPx !== null
                    ? {
                        width: `${trayGeometry.viewportWidthPx}px`,
                        transitionProperty: "width",
                        transitionDuration: "520ms",
                        transitionTimingFunction:
                          "cubic-bezier(0.22, 1, 0.36, 1)",
                      }
                    : { width: "260px" }
                }
                className="max-w-full overflow-hidden"
              >
                <div
                  ref={activeTrayTrackRef}
                  key={`active-${activeBranch.slug}-${branchSwapNonce}`}
                  style={{
                    transform: `translateX(-${trayGeometry.offsetXPx}px)`,
                    transitionProperty: "transform",
                    transitionDuration: "520ms",
                    transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="flex w-max flex-nowrap items-center gap-2"
                >
                  {activeBranch.capabilities.map((cap, capIdx) => {
                    const isCurrentCap = capIdx === capabilityIndex;
                    const isCompletedCap = capIdx < capabilityIndex;
                    const isTrayMeasured =
                      trayGeometry.viewportWidthPx !== null;
                    const isVisibleInWindow =
                      capIdx >= trayWindowStart &&
                      capIdx < trayWindowStart + visibleSubBranchCount;
                    const visibleCount = Math.min(
                      visibleSubBranchCount,
                      activeBranch.capabilities.length,
                    );
                    const reverseIdx = Math.max(0, visibleCount - 1 - capIdx);
                    const isInitialLoad = branchSwapNonce === 0;
                    const entryDelayMs = isInitialLoad
                      ? 580 + reverseIdx * 95
                      : 60 + reverseIdx * 55;
                    // On initial load, sync black fill wipe with Branch ("Build") at 1500ms
                    // On branch swap, wipe after the active pill finishes racing in (~680ms)
                    const activePillWipeDelayMs = isInitialLoad
                      ? 1500
                      : 60 + reverseIdx * 55 + 560;

                    return (
                      <div
                        key={cap.tag}
                        style={
                          isVisibleInWindow
                            ? { animationDelay: `${entryDelayMs}ms` }
                            : undefined
                        }
                        className={cn(
                          "shrink-0",
                          !isVisibleInWindow && "invisible pointer-events-none",
                          isVisibleInWindow &&
                            (isTrayMeasured
                              ? "animate-subbranch-race-in-left"
                              : "opacity-0"),
                        )}
                      >
                        <CapabilitySubBranchButton
                          label={cap.tag}
                          isActive={isCurrentCap}
                          isCompleted={isCompletedCap}
                          isHiddenInTray={!isVisibleInWindow}
                          initialWipeDelayMs={activePillWipeDelayMs}
                          onClick={() =>
                            scheduleContentSwap(branchIndex, capIdx)
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <TwinCursorFillButtons
              shouldStopPropagation
              className="mt-8"
              leftButton={{
                label: `Explore ${activeBranch.label}`,
                href: `/services/${activeBranch.slug}`,
              }}
              rightButton={{
                label: "Start a Project",
                href: `/contact?branch=${activeBranch.slug}`,
              }}
              renderLeftWrapper={(button) => (
                <div
                  style={{ animationDelay: "940ms" }}
                  className="animate-hero-cta-rise"
                >
                  {button}
                </div>
              )}
              renderRightWrapper={(button) => (
                <div
                  style={{ animationDelay: "1080ms" }}
                  className="animate-hero-cta-rise"
                >
                  {button}
                </div>
              )}
            />
          </div>
        </div>
      </FlipGrid>
    </section>
  );
}