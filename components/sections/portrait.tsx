import { UserRound } from "lucide-react";
import Image from "next/image";

import { getContent } from "@/lib/content";
import { PORTRAIT } from "@/lib/portrait";

const frame =
  "relative aspect-square w-full max-w-72 shrink-0 overflow-hidden rounded-lg border bg-surface lg:mt-20 lg:max-w-80";

/**
 * Samir's photo, cut to a square around the face. Until there is one, only a developer sees the
 * empty place. Visitors never do.
 */
export function Portrait({ className = "" }: { className?: string }) {
  if (PORTRAIT) {
    return (
      <div className={`${frame} border-line ${className}`}>
        <Image
          src={PORTRAIT}
          alt={`Portrait of ${getContent("profile").name}`}
          fill
          priority
          sizes="(min-width: 64rem) 20rem, 18rem"
          className="object-cover object-[50%_25%]"
        />
      </div>
    );
  }
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <div
      className={`${frame} flex flex-col items-center justify-center gap-3 border-dashed border-input p-6 text-center type-small text-muted ${className}`}
    >
      <UserRound aria-hidden className="size-10" strokeWidth={1.25} />
      <p className="font-medium text-ink">Your photo goes here</p>
      <p>
        Save it as <code className="type-mono">public/samir.jpg</code> and start the site again.
        Visitors do not see this box.
      </p>
    </div>
  );
}
