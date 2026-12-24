import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

export type SmartLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & { href: string };

const isPage = (href: string) => /^\/(?!api(\/|$))[^.]*$/.test(href);

/** One link for every address: pages use the router, other sites open in a new tab. */
export function SmartLink({ href, children, ...props }: SmartLinkProps) {
  if (isPage(href)) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  if (!/^https?:/.test(href)) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
