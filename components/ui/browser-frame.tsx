import Image from "next/image";

import { cn } from "@/lib/cn";
import type { Screenshot } from "@/types/content";

/** A real screenshot in a plain browser window with the project's address. */
export function BrowserFrame({
  screenshot,
  address,
  sizes,
  priority = false,
  className,
}: {
  screenshot: Screenshot;
  address: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn("overflow-hidden rounded-md border border-line-strong bg-surface-2", className)}
    >
      <div aria-hidden className="flex h-8 items-center gap-1.5 border-b border-line px-3">
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="ml-2 truncate type-mono text-subtle">{address}</span>
      </div>
      <div className="aspect-16/10 overflow-hidden">
        <Image
          src={screenshot.src}
          alt={screenshot.alt}
          width={screenshot.width}
          height={screenshot.height}
          sizes={sizes}
          priority={priority}
          className="size-full object-cover object-top transition-transform duration-600 ease-standard group-hover/card:scale-102"
        />
      </div>
    </div>
  );
}
