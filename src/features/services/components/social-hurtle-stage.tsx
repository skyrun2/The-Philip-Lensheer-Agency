"use client";

import { useEffect, useRef } from "react";

interface SocialPlatformItem {
  readonly id: string;
  readonly name: string;
  readonly reaction: "like" | "heart";
  readonly renderIcon: () => React.ReactNode;
}

const SOCIAL_PLATFORMS: readonly SocialPlatformItem[] = [
  {
    id: "facebook",
    name: "Facebook",
    reaction: "like",
    renderIcon: () => (
      <svg
        className="h-14 w-14 text-canvas sm:h-16 sm:w-16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.05.29-1.73 1.76-1.73Z" />
      </svg>
    ),
  },
  {
    id: "instagram",
    name: "Instagram",
    reaction: "like",
    renderIcon: () => (
      <svg
        className="h-14 w-14 text-canvas sm:h-16 sm:w-16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: "tiktok",
    name: "TikTok",
    reaction: "heart",
    renderIcon: () => (
      <svg
        className="h-14 w-14 text-canvas sm:h-16 sm:w-16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M15.8 3h-2.6v11.1a2.7 2.7 0 1 1-2.7-2.7c.28 0 .55.04.8.12V8.8a5.4 5.4 0 1 0 4.5 5.3V8.4a6.8 6.8 0 0 0 3.9 1.2V7A4.2 4.2 0 0 1 15.8 3Z" />
      </svg>
    ),
  },
  {
    id: "x",
    name: "X",
    reaction: "heart",
    renderIcon: () => (
      <svg
        className="h-12 w-12 text-canvas sm:h-14 sm:w-14"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    id: "youtube",
    name: "YouTube",
    reaction: "like",
    renderIcon: () => (
      <svg
        className="h-14 w-14 text-canvas sm:h-16 sm:w-16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81ZM10 15.15V8.85L15.45 12 10 15.15Z" />
      </svg>
    ),
  },
];

export function SocialHurtleStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const actorRefs = useRef<(HTMLDivElement | null)[]>([]);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shimmerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const shadow = shadowRef.current;
    if (!stage || !shadow) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      const firstActor = actorRefs.current[0];
      const firstBadge = badgeRefs.current[0];
      if (firstActor) {
        firstActor.style.opacity = "1";
        firstActor.style.transform = "translate3d(0px, 0, 0)";
      }
      if (firstBadge) {
        firstBadge.style.opacity = "1";
        firstBadge.style.transform = "translate3d(0, 0px, 0) scale(1)";
      }
      return;
    }

    let isCancelled = false;
    let sequenceToken = 0;
    let activeAnimations: Animation[] = [];
    let overlapTimerId: number | null = null;

    const runAnimation = (
      element: Element,
      keyframes: Keyframe[],
      options: KeyframeAnimationOptions,
    ) => {
      const anim = element.animate(keyframes, options);
      activeAnimations.push(anim);
      anim.finished
        .catch(() => {})
        .finally(() => {
          activeAnimations = activeAnimations.filter((item) => item !== anim);
        });
      return anim;
    };

    const wait = (ms: number) => {
      const timerAnim = stage.animate([{ opacity: 1 }, { opacity: 1 }], {
        duration: ms,
      });
      activeAnimations.push(timerAnim);
      return timerAnim.finished
        .catch(() => {})
        .finally(() => {
          activeAnimations = activeAnimations.filter((item) => item !== timerAnim);
        });
    };

    const playPlatformCycle = async (
      index: number,
      token: number,
      onStartExit: () => void,
    ) => {
      if (isCancelled || token !== sequenceToken) return;

      const actor = actorRefs.current[index];
      const badge = badgeRefs.current[index];
      const shimmer = shimmerRefs.current[index];
      if (!actor || !badge || !shimmer) return;

      actor.style.opacity = "1";
      actor.style.transform =
        "translate3d(260px, 0, 0) skewX(-16deg) scaleX(1.12)";
      badge.style.opacity = "0";
      badge.style.transform = "translate3d(0, 18px, 0) scale(0.35)";
      shimmer.style.left = "-120%";

      runAnimation(
        shadow,
        [
          { opacity: 0, transform: "translateY(76px) scaleX(0.3)" },
          {
            opacity: 0.55,
            transform: "translateY(76px) scaleX(1.05)",
            offset: 0.72,
          },
          { opacity: 0.42, transform: "translateY(76px) scaleX(0.95)" },
        ],
        { duration: 520, easing: "ease-out", fill: "forwards" },
      );

      const enterAnim = runAnimation(
        actor,
        [
          {
            transform:
              "translate3d(260px, 0, 0) skewX(-18deg) scaleX(1.14) scaleY(0.92)",
            opacity: 0.35,
            offset: 0,
          },
          {
            transform:
              "translate3d(-20px, 0, 0) skewX(11deg) scaleX(0.91) scaleY(1.07)",
            opacity: 1,
            offset: 0.62,
          },
          {
            transform:
              "translate3d(7px, 0, 0) skewX(-4deg) scaleX(1.03) scaleY(0.98)",
            opacity: 1,
            offset: 0.82,
          },
          {
            transform: "translate3d(0px, 0, 0) skewX(0deg) scaleX(1) scaleY(1)",
            opacity: 1,
            offset: 1,
          },
        ],
        {
          duration: 520,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "forwards",
        },
      );

      await enterAnim.finished;
      if (isCancelled || token !== sequenceToken) return;

      runAnimation(
        actor,
        [
          { transform: "translate3d(0, 0, 0) scale(1, 1)" },
          {
            transform: "translate3d(0, 4px, 0) scale(1.05, 0.94)",
            offset: 0.35,
          },
          { transform: "translate3d(0, 0, 0) scale(1, 1)", offset: 1 },
        ],
        { duration: 300, easing: "ease-out" },
      );

      const badgePopAnim = runAnimation(
        badge,
        [
          { opacity: 0, transform: "translate3d(0, 20px, 0) scale(0.3)" },
          {
            opacity: 1,
            transform: "translate3d(0, -6px, 0) scale(1.12)",
            offset: 0.65,
          },
          { opacity: 1, transform: "translate3d(0, 0px, 0) scale(1)", offset: 1 },
        ],
        {
          duration: 360,
          easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
          fill: "forwards",
        },
      );

      await badgePopAnim.finished;
      if (isCancelled || token !== sequenceToken) return;

      const shimmerSweep1 = runAnimation(
        shimmer,
        [{ left: "-120%" }, { left: "160%" }],
        {
          duration: 560,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
        },
      );

      const badgeHover = runAnimation(
        badge,
        [
          { transform: "translate3d(0, 0px, 0) scale(1)" },
          { transform: "translate3d(0, -5px, 0) scale(1.04)", offset: 0.5 },
          { transform: "translate3d(0, 0px, 0) scale(1)", offset: 1 },
        ],
        {
          duration: 920,
          easing: "ease-in-out",
        },
      );

      await shimmerSweep1.finished;
      if (isCancelled || token !== sequenceToken) return;

      await wait(85);
      if (isCancelled || token !== sequenceToken) return;

      const shimmerSweep2 = runAnimation(
        shimmer,
        [{ left: "-120%" }, { left: "160%" }],
        {
          duration: 480,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
        },
      );

      await Promise.all([shimmerSweep2.finished, badgeHover.finished]);
      if (isCancelled || token !== sequenceToken) return;

      const badgeFadeAnim = runAnimation(
        badge,
        [
          { opacity: 1, transform: "translate3d(0, 0px, 0) scale(1)" },
          { opacity: 0, transform: "translate3d(0, -10px, 0) scale(0.75)" },
        ],
        {
          duration: 260,
          easing: "cubic-bezier(0.4, 0, 1, 1)",
          fill: "forwards",
        },
      );

      await badgeFadeAnim.finished;
      if (isCancelled || token !== sequenceToken) return;

      await wait(60);
      if (isCancelled || token !== sequenceToken) return;

      overlapTimerId = window.setTimeout(() => {
        if (!isCancelled && token === sequenceToken) {
          onStartExit();
        }
      }, 130);

      runAnimation(
        shadow,
        [
          { opacity: 0.42, transform: "translateY(76px) scaleX(0.95)" },
          { opacity: 0, transform: "translateY(76px) scaleX(0.25)" },
        ],
        { duration: 340, easing: "ease-in", fill: "forwards" },
      );

      const exitAnim = runAnimation(
        actor,
        [
          {
            transform:
              "translate3d(8px, 0, 0) skewX(6deg) scaleX(0.96) scaleY(1.03)",
            opacity: 1,
            offset: 0.18,
          },
          {
            transform:
              "translate3d(-260px, 0, 0) skewX(-20deg) scaleX(1.18) scaleY(0.9)",
            opacity: 0,
            offset: 1,
          },
        ],
        {
          duration: 420,
          easing: "cubic-bezier(0.55, 0.05, 0.85, 0.25)",
          fill: "forwards",
        },
      );

      await exitAnim.finished;
      if (isCancelled || token !== sequenceToken) return;

      actor.style.opacity = "0";
      actor.style.transform = "translate3d(260px, 0, 0)";
    };

    const startSequence = (startIndex = 0) => {
      sequenceToken += 1;
      const token = sequenceToken;

      activeAnimations.forEach((anim) => anim.cancel());
      activeAnimations = [];

      actorRefs.current.forEach((actor, idx) => {
        if (actor) {
          actor.style.opacity = "0";
          actor.style.transform = "translate3d(260px, 0, 0)";
        }
        const badge = badgeRefs.current[idx];
        if (badge) {
          badge.style.opacity = "0";
        }
        const shimmer = shimmerRefs.current[idx];
        if (shimmer) {
          shimmer.style.left = "-120%";
        }
      });

      const triggerStep = (idx: number) => {
        if (isCancelled || token !== sequenceToken) return;
        const nextIdx = (idx + 1) % SOCIAL_PLATFORMS.length;
        playPlatformCycle(idx, token, () => {
          triggerStep(nextIdx);
        });
      };

      triggerStep(startIndex);
    };

    startSequence(0);

    return () => {
      isCancelled = true;
      if (overlapTimerId !== null) {
        window.clearTimeout(overlapTimerId);
      }
      activeAnimations.forEach((anim) => anim.cancel());
    };
  }, []);

  return (
    <div className="relative flex aspect-square w-full max-w-[540px] items-center justify-center overflow-hidden [mask-image:radial-gradient(ellipse_78%_78%_at_50%_50%,black_52%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_78%_78%_at_50%_50%,black_52%,transparent_100%)]">
      {/* Subtle ambient lift & faint dissolving grid matching #404040 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0.015)_45%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(circle_at_50%_50%,black_22%,transparent_70%)] [-webkit-mask-image:radial-gradient(circle_at_50%_50%,black_22%,transparent_70%)]"
      />

      {/* Frameless Animation Stage */}
      <div
        ref={stageRef}
        aria-label="Animated preview of social channels managed by TPLA"
        className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden"
      >
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-4 w-28 rounded-full bg-ink/65 opacity-0 blur-xs"
        />

        {SOCIAL_PLATFORMS.map((platform, index) => (
          <div
            key={platform.id}
            ref={(el) => {
              actorRefs.current[index] = el;
            }}
            className="pointer-events-none absolute flex flex-col items-center justify-center opacity-0 will-change-transform"
          >
            {/* Monochrome Floating Reaction Badge */}
            <div
              ref={(el) => {
                badgeRefs.current[index] = el;
              }}
              className="relative mb-5 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-canvas/30 bg-canvas text-ink opacity-0 shadow-lg sm:h-16 sm:w-16"
            >
              {platform.reaction === "like" ? (
                <svg
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M2 20h2c.55 0 1-.45 1-1v-9c0-.55-.45-1-1-1H2v11zm19.83-7.12c.11-.25.17-.52.17-.8V11c0-1.1-.9-2-2-2h-5.5l.92-4.65c.05-.22.02-.46-.08-.66-.23-.45-.52-.86-.88-1.22L14 2 7.59 8.41C7.21 8.79 7 9.3 7 9.83v7.84C7 18.95 8.05 20 9.34 20h8.11c.7 0 1.36-.37 1.72-.97l2.66-6.15z" />
                </svg>
              ) : (
                <svg
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              )}
              <div
                ref={(el) => {
                  shimmerRefs.current[index] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute -top-1/2 -left-[120%] h-[200%] w-3/4 rotate-25 bg-gradient-to-r from-transparent via-ink/25 to-transparent"
              />
            </div>

            {/* Monochrome Architectural Squircle Tile */}
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl border border-canvas/20 bg-ink/75 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.08)_inset] sm:h-32 sm:w-32">
              {platform.renderIcon()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}