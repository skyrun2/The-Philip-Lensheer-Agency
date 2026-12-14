"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { AgencyLogo } from "@/components/shared/agency-logo";
import { CursorFillButton } from "@/components/ui/cursor-fill-button";
import { PRIMARY_NAVIGATION_ITEMS } from "@/constants/app-constants";
import { useUiStore } from "@/stores/use-ui-store";
import { cn } from "@/utils/cn";

interface UnderlineMetrics {
  left: number;
  width: number;
  isVisible: boolean;
}

interface DropdownIndicatorMetrics {
  top: number;
  height: number;
  isVisible: boolean;
}

export function Header() {
  const pathname = usePathname();
  const isMobileMenuOpen = useUiStore((state) => state.isMobileMenuOpen);
  const toggleMobileMenu = useUiStore((state) => state.toggleMobileMenu);
  const setIsMobileMenuOpen = useUiStore((state) => state.setIsMobileMenuOpen);

  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [openDropdownHref, setOpenDropdownHref] = useState<string | null>(null);
  const [hoveredSubHref, setHoveredSubHref] = useState<string | null>(null);
  const [underlineMetrics, setUnderlineMetrics] = useState<UnderlineMetrics>({
    left: 0,
    width: 0,
    isVisible: false,
  });
  const [dropdownIndicatorMetrics, setDropdownIndicatorMetrics] =
    useState<DropdownIndicatorMetrics>({
      top: 0,
      height: 0,
      isVisible: false,
    });

  const lastScrollYRef = useRef(0);
  const desktopNavRef = useRef<HTMLElement>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const dropdownItemRefs = useRef<Record<string, HTMLLIElement | null>>({});

  const activeNavItem = PRIMARY_NAVIGATION_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const activeHref = activeNavItem?.href ?? null;
  const targetHref = hoveredHref ?? activeHref;

  const openDropdownItem = PRIMARY_NAVIGATION_ITEMS.find(
    (item) => item.href === openDropdownHref,
  );
  const activeSubItem = openDropdownItem?.children?.find(
    (subItem) =>
      pathname === subItem.href || pathname.startsWith(`${subItem.href}/`),
  );
  const targetSubHref = hoveredSubHref ?? activeSubItem?.href ?? null;

  const updateDropdownIndicatorMetrics = useCallback(() => {
    const targetElement = targetSubHref
      ? dropdownItemRefs.current[targetSubHref]
      : null;
    if (!targetElement) {
      setDropdownIndicatorMetrics((prev) =>
        prev.isVisible ? { ...prev, isVisible: false } : prev,
      );
      return;
    }

    const verticalInset = 6;
    setDropdownIndicatorMetrics({
      top: targetElement.offsetTop + verticalInset,
      height: Math.max(targetElement.offsetHeight - verticalInset * 2, 12),
      isVisible: true,
    });
  }, [targetSubHref]);

  useEffect(() => {
    updateDropdownIndicatorMetrics();
  }, [updateDropdownIndicatorMetrics, openDropdownHref]);

  const updateUnderlineMetrics = useCallback(() => {
    const navElement = desktopNavRef.current;
    const targetElement = targetHref ? navLinkRefs.current[targetHref] : null;
    if (!navElement || !targetElement) {
      setUnderlineMetrics((prev) =>
        prev.isVisible ? { ...prev, isVisible: false } : prev,
      );
      return;
    }

    const navRect = navElement.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();

    setUnderlineMetrics({
      left: targetRect.left - navRect.left,
      width: targetRect.width,
      isVisible: true,
    });
  }, [targetHref]);

  useEffect(() => {
    updateUnderlineMetrics();
  }, [updateUnderlineMetrics]);

  useEffect(() => {
    const navElement = desktopNavRef.current;
    if (!navElement) return;

    const resizeObserver = new ResizeObserver(() => {
      updateUnderlineMetrics();
    });
    resizeObserver.observe(navElement);

    window.addEventListener("resize", updateUnderlineMetrics);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateUnderlineMetrics);
    };
  }, [updateUnderlineMetrics]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollYRef.current;

      if (currentScrollY <= 12) {
        setIsHeaderVisible(true);
      } else if (delta > 2 && !isMobileMenuOpen) {
        setIsHeaderVisible(false);
      } else if (delta < -4) {
        setIsHeaderVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobileMenuOpen]);

  const handleLinkClick = () => {
    setIsMobileMenuOpen(false);
    setOpenDropdownHref(null);
    setHoveredSubHref(null);
    setHoveredHref(null);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border bg-canvas/95 backdrop-blur-xs transition-transform duration-300 ease-out will-change-transform",
        isHeaderVisible || isMobileMenuOpen
          ? "translate-y-0"
          : "-translate-y-full pointer-events-none",
      )}
    >
      <div className="mx-auto flex h-15 max-w-(--spacing-container) items-center justify-between px-6 min-[720px]:h-20 lg:px-12">
        <Link
          href="/"
          onClick={handleLinkClick}
          aria-label="The Philip Lensheer Agency — Home"
        >
          <AgencyLogo isResponsive />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <nav
            ref={desktopNavRef}
            onMouseLeave={() => {
              setHoveredHref(null);
              setOpenDropdownHref(null);
              setHoveredSubHref(null);
            }}
            className="relative flex items-center gap-8 lg:gap-10"
            aria-label="Primary"
          >
            {PRIMARY_NAVIGATION_ITEMS.map((item) => {
              const isCurrentRoute =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const hasChildren = Boolean(item.children?.length);
              const isDropdownOpen = openDropdownHref === item.href;

              if (!hasChildren) {
                return (
                  <Link
                    key={item.href}
                    ref={(element) => {
                      navLinkRefs.current[item.href] = element;
                    }}
                    href={item.href}
                    onMouseEnter={() => {
                      setHoveredHref(item.href);
                      setOpenDropdownHref(null);
                    }}
                    onFocus={() => {
                      setHoveredHref(item.href);
                      setOpenDropdownHref(null);
                    }}
                    onBlur={() => setHoveredHref(null)}
                    className={cn(
                      "relative py-1 text-sm tracking-tight transition-colors",
                      isCurrentRoute
                        ? "font-medium text-ink"
                        : "text-ink-muted hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div
                  key={item.href}
                  onMouseEnter={() => {
                    setHoveredHref(item.href);
                    setOpenDropdownHref(item.href);
                  }}
                  onMouseLeave={() => {
                    setOpenDropdownHref((prev) =>
                      prev === item.href ? null : prev,
                    );
                  }}
                  onFocus={() => {
                    setHoveredHref(item.href);
                    setOpenDropdownHref(item.href);
                  }}
                  onBlur={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.relatedTarget as Node | null,
                      )
                    ) {
                      setHoveredHref(null);
                      setOpenDropdownHref(null);
                    }
                  }}
                  className="relative"
                >
                  <Link
                    ref={(element) => {
                      navLinkRefs.current[item.href] = element;
                    }}
                    href={item.href}
                    onClick={handleLinkClick}
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="true"
                    className={cn(
                      "relative inline-flex items-center gap-1.5 py-1 text-sm tracking-tight transition-colors",
                      isCurrentRoute
                        ? "font-medium text-ink"
                        : "text-ink-muted hover:text-ink",
                    )}
                  >
                    <span>{item.label}</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className={cn(
                        "h-3 w-3 transition-transform duration-200",
                        isDropdownOpen ? "rotate-180 text-ink" : "opacity-65",
                      )}
                    >
                      <path
                        d="M2.5 4.5 6 8l3.5-3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>

                  <AnimatePresence>
                    {isDropdownOpen && item.children && (
                      <div className="absolute top-full left-0 z-50 w-52 pt-3 [perspective:600px]">
                        <motion.div
                          initial="closed"
                          animate="open"
                          exit="closed"
                          variants={{
                            closed: {
                              clipPath: "inset(0% 0% 100% 0%)",
                              opacity: 0.92,
                              transition: {
                                clipPath: {
                                  duration: 0.34,
                                  ease: [0.4, 0, 0.2, 1],
                                },
                                opacity: { duration: 0.22, delay: 0.12 },
                                staggerChildren: 0.04,
                                staggerDirection: -1,
                              },
                            },
                            open: {
                              clipPath: "inset(0% 0% 0% 0%)",
                              opacity: 1,
                              transition: {
                                clipPath: {
                                  duration: 0.42,
                                  ease: [0.22, 1, 0.36, 1],
                                },
                                opacity: { duration: 0.16 },
                                staggerChildren: 0.055,
                                delayChildren: 0.04,
                              },
                            },
                          }}
                          style={{ transformOrigin: "top center" }}
                          className="overflow-hidden rounded-xl border border-border bg-canvas/98 p-1.5 shadow-lg backdrop-blur-md will-change-[clip-path,transform]"
                        >
                          <motion.div
                            variants={{
                              closed: { opacity: 0, y: -6 },
                              open: {
                                opacity: 1,
                                y: 0,
                                transition: {
                                  duration: 0.24,
                                  ease: [0.22, 1, 0.36, 1],
                                },
                              },
                            }}
                            className="border-b border-border/70 px-3 py-1.5"
                          >
                            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                              Service Branches
                            </span>
                          </motion.div>
                          <ul
                            onMouseLeave={() => setHoveredSubHref(null)}
                            className="relative mt-1 flex flex-col divide-y divide-border/40"
                          >
                            <motion.span
                              aria-hidden="true"
                              initial={false}
                              animate={{
                                y: dropdownIndicatorMetrics.top,
                                height: dropdownIndicatorMetrics.height,
                                opacity: dropdownIndicatorMetrics.isVisible
                                  ? 1
                                  : 0,
                              }}
                              transition={{
                                y: {
                                  type: "spring",
                                  stiffness: 380,
                                  damping: 32,
                                  mass: 0.65,
                                },
                                height: {
                                  type: "spring",
                                  stiffness: 380,
                                  damping: 32,
                                  mass: 0.65,
                                },
                                opacity: { duration: 0.16, ease: "easeOut" },
                              }}
                              className="pointer-events-none absolute top-0 left-0.5 z-10 w-[2px] rounded-full bg-ink will-change-transform"
                            />
                            {item.children.map((subItem) => {
                              const isSubRouteActive =
                                pathname === subItem.href ||
                                pathname.startsWith(`${subItem.href}/`);
                              const isSubHovered =
                                hoveredSubHref === subItem.href;

                              return (
                                <motion.li
                                  key={subItem.href}
                                  ref={(element) => {
                                    dropdownItemRefs.current[subItem.href] =
                                      element;
                                  }}
                                  variants={{
                                    closed: {
                                      opacity: 0,
                                      y: -10,
                                      rotateX: -28,
                                      transition: {
                                        duration: 0.22,
                                        ease: [0.4, 0, 0.2, 1],
                                      },
                                    },
                                    open: {
                                      opacity: 1,
                                      y: 0,
                                      rotateX: 0,
                                      transition: {
                                        duration: 0.32,
                                        ease: [0.22, 1, 0.36, 1],
                                      },
                                    },
                                  }}
                                  style={{ transformOrigin: "top center" }}
                                >
                                  <Link
                                    href={subItem.href}
                                    onClick={handleLinkClick}
                                    onMouseEnter={() =>
                                      setHoveredSubHref(subItem.href)
                                    }
                                    onFocus={() =>
                                      setHoveredSubHref(subItem.href)
                                    }
                                    onBlur={() => setHoveredSubHref(null)}
                                    className={cn(
                                      "group flex items-center justify-between rounded-lg py-2.5 pr-3 pl-3.5 text-sm tracking-tight transition-colors",
                                      isSubRouteActive
                                        ? "bg-surface/80 font-medium text-ink"
                                        : isSubHovered
                                          ? "bg-surface/50 text-ink"
                                          : "text-ink-secondary hover:bg-surface/50 hover:text-ink",
                                    )}
                                  >
                                    <span>{subItem.label}</span>
                                    <span
                                      aria-hidden="true"
                                      className="text-xs text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-ink"
                                    >
                                      →
                                    </span>
                                  </Link>
                                </motion.li>
                              );
                            })}
                          </ul>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                x: underlineMetrics.left,
                width: underlineMetrics.width,
                opacity: underlineMetrics.isVisible ? 1 : 0,
              }}
              transition={{
                x: { type: "spring", stiffness: 360, damping: 32, mass: 0.7 },
                width: { type: "spring", stiffness: 360, damping: 32, mass: 0.7 },
                opacity: { duration: 0.18, ease: "easeOut" },
              }}
              className="pointer-events-none absolute -bottom-0.5 left-0 h-[1.5px] bg-ink will-change-transform"
            />
          </nav>

          <CursorFillButton href="/contact">Start a Project</CursorFillButton>
        </div>

        <button
          type="button"
          onClick={toggleMobileMenu}
          className="cursor-pointer font-mono text-xs uppercase tracking-widest text-ink md:hidden"
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? "Close" : "Menu"}
        </button>
      </div>

      <div
        aria-hidden={!isMobileMenuOpen}
        className={cn(
          "grid overflow-hidden transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden",
          isMobileMenuOpen
            ? "grid-rows-[1fr] border-t border-border-strong/20 opacity-100"
            : "pointer-events-none grid-rows-[0fr] border-t border-transparent opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden bg-surface-elevated shadow-sm">
          <nav
            className={cn(
              "flex flex-col gap-6 px-6 py-8 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isMobileMenuOpen ? "translate-y-0" : "-translate-y-6",
            )}
            aria-label="Mobile"
          >
            {PRIMARY_NAVIGATION_ITEMS.map((item) => {
              const isCurrentRoute =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <div key={item.href} className="flex flex-col gap-3">
                  <Link
                    href={item.href}
                    onClick={handleLinkClick}
                    tabIndex={isMobileMenuOpen ? 0 : -1}
                    className={cn(
                      "text-2xl font-medium tracking-tight transition-colors",
                      isCurrentRoute
                        ? "text-ink underline decoration-2 underline-offset-8"
                        : "text-ink-secondary hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>

                  {item.children && (
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pl-1">
                      {item.children.map((subItem) => {
                        const isSubRouteActive =
                          pathname === subItem.href ||
                          pathname.startsWith(`${subItem.href}/`);

                        return (
                          <Link
                            key={subItem.href}
                            href={subItem.href}
                            onClick={handleLinkClick}
                            tabIndex={isMobileMenuOpen ? 0 : -1}
                            className={cn(
                              "inline-flex items-center font-mono text-xs uppercase tracking-widest transition-colors",
                              isSubRouteActive
                                ? "font-medium text-ink underline underline-offset-4"
                                : "text-ink-muted hover:text-ink",
                            )}
                          >
                            <span>{subItem.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="pt-2">
              <CursorFillButton
                href="/contact"
                onClick={handleLinkClick}
                tabIndex={isMobileMenuOpen ? 0 : -1}
                className="px-6 py-3 text-sm"
              >
                Start a Project
              </CursorFillButton>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}