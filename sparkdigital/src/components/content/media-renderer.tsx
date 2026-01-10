import { useState } from "react";
import { cn } from "~/lib/utils";

export interface MediaItem {
  type: "image" | "video" | "chart" | "embed";
  src: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
}

export interface MediaRendererProps {
  media: MediaItem;
  className?: string;
  lazy?: boolean;
}

export function MediaRenderer({ media, className, lazy = true }: MediaRendererProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const containerClasses = cn(
    "relative overflow-hidden rounded-lg bg-muted",
    media.aspectRatio && `aspect-${media.aspectRatio}`,
    className,
  );

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => setHasError(true);

  if (hasError) {
    return (
      <div className={containerClasses}>
        <div className="text-muted-foreground flex h-full items-center justify-center">
          <div className="text-center">
            <div className="mb-2 text-2xl">📷</div>
            <p className="text-sm">Media failed to load</p>
            {media.caption && <p className="mt-1 text-xs">{media.caption}</p>}
          </div>
        </div>
      </div>
    );
  }

  const renderMedia = () => {
    switch (media.type) {
      case "image":
        return (
          <img
            src={media.src}
            alt={media.alt || ""}
            width={media.width}
            height={media.height}
            loading={lazy ? "lazy" : "eager"}
            onLoad={handleLoad}
            onError={handleError}
            className={cn(
              "h-full w-full object-cover transition-opacity duration-300",
              isLoaded ? "opacity-100" : "opacity-0",
            )}
          />
        );

      case "video":
        return (
          <video
            src={media.src}
            width={media.width}
            height={media.height}
            controls
            preload={lazy ? "metadata" : "auto"}
            onLoadedData={handleLoad}
            onError={handleError}
            className={cn(
              "h-full w-full transition-opacity duration-300",
              isLoaded ? "opacity-100" : "opacity-0",
            )}
          >
            Your browser does not support the video tag.
          </video>
        );

      case "chart":
        return (
          <div className="flex h-full w-full items-center justify-center">
            <iframe
              src={media.src}
              width={media.width || "100%"}
              height={media.height || "100%"}
              onLoad={handleLoad}
              onError={handleError}
              className={cn(
                "h-full w-full border-0 transition-opacity duration-300",
                isLoaded ? "opacity-100" : "opacity-0",
              )}
              title={media.alt || "Chart"}
            />
          </div>
        );

      case "embed":
        return (
          <div className="h-full w-full">
            <iframe
              src={media.src}
              width={media.width || "100%"}
              height={media.height || "100%"}
              onLoad={handleLoad}
              onError={handleError}
              className={cn(
                "h-full w-full border-0 transition-opacity duration-300",
                isLoaded ? "opacity-100" : "opacity-0",
              )}
              title={media.alt || "Embedded content"}
              allowFullScreen
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <figure className="my-6">
      <div className={containerClasses}>
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-muted-foreground animate-pulse">Loading...</div>
          </div>
        )}
        {renderMedia()}
      </div>
      {media.caption && (
        <figcaption className="text-muted-foreground mt-2 text-center text-sm">
          {media.caption}
        </figcaption>
      )}
    </figure>
  );
}

export interface MediaGalleryProps {
  items: MediaItem[];
  className?: string;
  columns?: 1 | 2 | 3 | 4;
}

export function MediaGallery({ items, className, columns = 2 }: MediaGalleryProps) {
  const gridClasses = cn(
    "grid gap-4",
    columns === 1 && "grid-cols-1",
    columns === 2 && "grid-cols-1 md:grid-cols-2",
    columns === 3 && "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    columns === 4 && "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    className,
  );

  return (
    <div className={gridClasses}>
      {items.map((item, index) => (
        <MediaRenderer key={index} media={item} className="w-full" />
      ))}
    </div>
  );
}
