"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AgencyLogo } from "@/components/shared/agency-logo";
import { PRIMARY_NAVIGATION_ITEMS } from "@/constants/app-constants";
import { useUiStore } from "@/stores/use-ui-store";
import { cn } from "@/utils/cn";

export function Header() {
  const pathname = usePathname();
  const isMobileMenuOpen = useUiStore((state) => state.isMobileMenuOpen);
  const toggleMobileMenu = useUiStore((state) => state.toggleMobileMenu);
  const setIsMobileMenuOpen = useUiStore((state) => state.setIsMobileMenuOpen);

  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollYRef = useRef(0);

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
        <Link href="/" onClick={handleLinkClick} aria-label="Home">
          <AgencyLogo />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <nav className="flex items-center gap-8 lg:gap-10" aria-label="Primary">
            {PRIMARY_NAVIGATION_ITEMS.map((item) => {
              const isCurrentRoute =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-sm tracking-tight transition-colors",
                    isCurrentRoute
                      ? "font-medium text-ink underline underline-offset-8"
                      : "text-ink-muted hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-medium tracking-tight text-canvas transition-opacity hover:opacity-80"
          >
            <span>Start a Project</span>
            <span aria-hidden="true">→</span>
          </Link>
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
                <Link
                  key={item.href}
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
              );
            })}
            <div className="pt-2">
              <Link
                href="/contact"
                onClick={handleLinkClick}
                tabIndex={isMobileMenuOpen ? 0 : -1}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
              >
                <span>Start a Project</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}