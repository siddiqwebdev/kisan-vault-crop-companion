import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

/**
 * Tracks whether an element has entered (or approached) the viewport.
 * Starts false so SSR and initial paint match; flips true on intersection.
 */
export function useInView(rootMargin = "300px") {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (inView) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, rootMargin]);

  return { ref, inView };
}

/**
 * Progressively reveals an array in fixed-size chunks, resetting when resetKey changes.
 */
export function useProgressiveList<T>(items: readonly T[], initialCount = 12, step = 12, resetKey?: string | number) {
  const [visibleCount, setVisibleCount] = useState(initialCount);

  useEffect(() => {
    setVisibleCount(initialCount);
  }, [initialCount, resetKey]);

  const visibleItems = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;
  const loadMore = () => setVisibleCount((c) => Math.min(items.length, c + step));

  return { visibleItems, hasMore, loadMore, totalCount: items.length };
}

/**
 * Auto-loads the next batch when scrolled near the bottom, with a manual Load more fallback.
 */
export function LazyLoadMore({
  hasMore,
  isLoading = false,
  onLoadMore,
  label = "Load more",
}: {
  hasMore: boolean;
  isLoading?: boolean;
  onLoadMore: () => void;
  label?: string;
}) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    if (!hasMore || isLoading) return;
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin: "320px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoading]);

  if (!hasMore && !isLoading) return null;

  return (
    <div ref={sentinelRef} className="mt-8 flex flex-col items-center justify-center gap-3 py-2">
      {isLoading ? (
        <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" /> Loading more…
        </span>
      ) : (
        <button
          type="button"
          onClick={onLoadMore}
          className="rounded-full border border-border bg-card px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          {label}
        </button>
      )}
    </div>
  );
}