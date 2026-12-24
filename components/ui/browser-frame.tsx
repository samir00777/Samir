import { getImageProps } from "next/image";

import { cn } from "@/lib/cn";
import type { Screenshot } from "@/types/content";

/** A real screenshot in a plain browser window with the project's address. */
export function BrowserFrame({
  screenshot,
  address,
  sizes,
  priority = false,
  grow = false,
  className,
}: {
  screenshot: Screenshot;
  address: string;
  sizes: string;
  priority?: boolean;
  /** Fills the height that is left, for cards that stand next to a taller one. */
  grow?: boolean;
  className?: string;
}) {
  // The same optimised sources as next/image, without shipping its browser code.
  const { props } = getImageProps({
    src: screenshot.src,
    alt: screenshot.alt,
    width: screenshot.width,
    height: screenshot.height,
    sizes,
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : undefined,
  });
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-md border border-line-strong bg-surface-2",
        grow && "flex-1",
        className,
      )}
    >
      <div aria-hidden className="flex h-8 shrink-0 items-center gap-1.5 border-b border-line px-3">
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="ml-2 truncate type-mono text-subtle">{address}</span>
      </div>
      <div
        className={cn(
          "relative aspect-16/10 overflow-hidden",
          grow && "lg:aspect-auto lg:min-h-64 lg:flex-1",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- props come from getImageProps */}
        <img
          {...props}
          alt={screenshot.alt}
          className="absolute inset-0 size-full object-cover object-top transition-transform duration-600 ease-standard group-hover/card:scale-102"
        />
      </div>
    </div>
  );
}
