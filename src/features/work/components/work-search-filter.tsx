"use client";

import { useEffect, useRef, useState } from "react";
import {
  WORK_SUB_SERVICE_FILTERS,
  type WorkSubServiceFilter,
} from "@/constants/work-constants";
import { cn } from "@/utils/cn";

interface WorkSearchFilterProps {
  searchQuery: string;
  selectedSubService: WorkSubServiceFilter;
  onSearchQueryChange: (value: string) => void;
  onSelectSubService: (filter: WorkSubServiceFilter) => void;
}

export function WorkSearchFilter({
  searchQuery,
  selectedSubService,
  onSearchQueryChange,
  onSelectSubService,
}: WorkSearchFilterProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const clearPendingClose = () => {
    if (closeTimeoutRef.current !== null) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearPendingClose();
    setIsDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    clearPendingClose();
    closeTimeoutRef.current = window.setTimeout(() => {
      if (document.activeElement !== inputRef.current) {
        setIsDropdownOpen(false);
      }
    }, 160);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      clearPendingClose();
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelectOption = (option: WorkSubServiceFilter) => {
    onSelectSubService(option);
    if (option === "All") {
      onSearchQueryChange("");
    }
    setIsDropdownOpen(false);
  };

  return (
    <div
      ref={wrapperRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-md"
    >
      {/* Top Search Pill Bar ("I want to see... →") */}
      <div
        className={cn(
          "relative flex h-12 w-full items-center justify-between rounded-xl border bg-surface px-4 transition-colors",
          isDropdownOpen
            ? "border-border-strong bg-surface-elevated"
            : "border-border hover:border-border-strong",
        )}
      >
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onFocus={() => setIsDropdownOpen(true)}
          onChange={(event) => {
            onSearchQueryChange(event.target.value);
            if (!isDropdownOpen) {
              setIsDropdownOpen(true);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsDropdownOpen(false);
              inputRef.current?.blur();
            }
          }}
          placeholder={
            selectedSubService === "All"
              ? "I want to see..."
              : `I want to see: ${selectedSubService}`
          }
          aria-label="Search work or filter by sub-service"
          aria-expanded={isDropdownOpen}
          aria-haspopup="listbox"
          className="w-full bg-transparent pr-8 font-sans text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />

        {searchQuery || selectedSubService !== "All" ? (
          <button
            type="button"
            onClick={() => {
              onSearchQueryChange("");
              onSelectSubService("All");
            }}
            aria-label="Reset work filter"
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full font-mono text-xs text-ink-muted transition-colors hover:bg-ink hover:text-canvas"
          >
            ✕
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="pointer-events-none shrink-0 font-mono text-base text-ink"
          >
            →
          </span>
        )}
      </div>

      {/* Hover / Focus Sub-Services Dropdown Panel */}
      <div
        role="listbox"
        aria-label="Filter projects by sub-service"
        className={cn(
          "absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-xl transition-all duration-200 ease-out origin-top",
          isDropdownOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1.5 scale-[0.98] opacity-0",
        )}
      >
        {/* Subtle Monogram Watermark Behind Dropdown Items */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]"
        >
          <span className="font-sans text-[9rem] font-semibold tracking-tighter text-ink select-none">
            TPLA
          </span>
        </div>

        <ul className="relative z-10 max-h-[22rem] space-y-0.5 overflow-y-auto no-scrollbar">
          {WORK_SUB_SERVICE_FILTERS.map((subService) => {
            const isSelected = selectedSubService === subService;
            return (
              <li key={subService} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelectOption(subService)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left font-sans text-sm transition-colors",
                    isSelected
                      ? "bg-surface-elevated font-medium text-ink"
                      : "text-ink-secondary hover:bg-surface-elevated/80 hover:text-ink",
                  )}
                >
                  <span>{subService}</span>
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs text-ink"
                    >
                      ●
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}