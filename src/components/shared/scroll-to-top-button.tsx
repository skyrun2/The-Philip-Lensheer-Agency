"use client";

export function ScrollToTopButton() {
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={handleScrollToTop}
      aria-label="Scroll back to top"
      className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 font-mono text-xs uppercase tracking-widest text-ink transition-colors hover:border-border-strong hover:bg-ink hover:text-canvas"
    >
      <span>Back to Top</span>
      <span aria-hidden="true">↑</span>
    </button>
  );
}