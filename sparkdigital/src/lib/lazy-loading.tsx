import React, { ComponentType, lazy, Suspense } from "react";

/**
 * Utility for creating lazy-loaded components with loading fallbacks
 */
export function createLazyComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  fallback?: React.ComponentType,
) {
  const LazyComponent = lazy(importFn);

  return function LazyWrapper(props: React.ComponentProps<T>) {
    const LoadingFallback = fallback || DefaultLoadingFallback;

    return (
      <Suspense fallback={<LoadingFallback />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

/**
 * Default loading fallback component
 */
function DefaultLoadingFallback() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="border-primary h-8 w-8 animate-spin rounded-full border-2 border-t-transparent" />
    </div>
  );
}

/**
 * Skeleton loading component for content areas
 */
export function ContentSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="bg-muted h-4 rounded"
          style={{ width: `${Math.random() * 40 + 60}%` }}
        />
      ))}
    </div>
  );
}

/**
 * Card skeleton for blog posts and similar content
 */
export function CardSkeleton() {
  return (
    <div className="border-border/60 bg-card/70 animate-pulse rounded-2xl border p-5">
      <div className="flex items-center justify-between">
        <div className="bg-muted h-3 w-16 rounded" />
        <div className="bg-muted h-3 w-20 rounded" />
      </div>
      <div className="bg-muted mt-3 h-6 w-3/4 rounded" />
      <div className="mt-2 space-y-2">
        <div className="bg-muted h-4 w-full rounded" />
        <div className="bg-muted h-4 w-2/3 rounded" />
      </div>
      <div className="mt-3 flex gap-2">
        <div className="bg-muted h-6 w-12 rounded-full" />
        <div className="bg-muted h-6 w-16 rounded-full" />
      </div>
    </div>
  );
}

/**
 * Image lazy loading with intersection observer
 */
export function LazyImage({
  src,
  alt,
  className,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      {...props}
    />
  );
}
