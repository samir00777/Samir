"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

import { type EmailParts, joinEmail } from "@/lib/email";

import { ButtonLink } from "./button";
import { CopyButton } from "./copy-button";

const never = () => () => undefined;

/** The mailto address exists only in the browser. Before that, the link leads to the form. */
function useMailto(email: EmailParts): string {
  return useSyncExternalStore(
    never,
    () => `mailto:${joinEmail(email)}`,
    () => "/contact",
  );
}

/** The address as text. The @ sits in its own element, so the source never holds it whole. */
export function EmailText({ email: [user, domain] }: { email: EmailParts }) {
  return (
    <span className="wrap-anywhere">
      {user}
      <span>@</span>
      {domain}
    </span>
  );
}

export function EmailLink({
  email,
  children,
  className,
}: {
  email: EmailParts;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={useMailto(email)} className={className}>
      {children}
    </a>
  );
}

export function EmailButton({
  email,
  children = "Email me",
  variant = "primary",
  size = "lg",
}: {
  email: EmailParts;
  children?: ReactNode;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
}) {
  return (
    <ButtonLink href={useMailto(email)} variant={variant} size={size}>
      {children}
    </ButtonLink>
  );
}

/** Shows the address and copies it. */
export function CopyEmail({
  email,
  size = "lg",
  className,
}: {
  email: EmailParts;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <CopyButton
      text={joinEmail(email)}
      label="copy email address"
      message="Email copied"
      event="email_copy"
      variant="ghost"
      size={size}
      className={className}
    >
      <EmailText email={email} />
    </CopyButton>
  );
}
