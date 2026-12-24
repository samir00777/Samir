"use client";

import { Download } from "lucide-react";

import { track } from "@/lib/analytics";

import { ButtonLink } from "./button";

/** Downloads the résumé PDF and counts the download. */
export function ResumeLink({
  href,
  variant = "secondary",
  size = "lg",
  className,
}: {
  href: string;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <ButtonLink
      href={href}
      download
      variant={variant}
      size={size}
      className={className}
      onClick={() => track("resume_download")}
    >
      <Download aria-hidden className="size-5" strokeWidth={1.5} />
      Download résumé
    </ButtonLink>
  );
}
